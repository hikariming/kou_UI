import ts from "typescript";
import { CODE_TEXT, trimCode } from "../src/i18n/code.ts";

/**
 * The site is written in Chinese, and the Chinese text is also the key of every translation.
 * This wraps each Chinese string in a lookup at build time, so page code stays plain:
 *   <p>共 {n} 条</p>            →  <p>{__tn("共 {0} 条", n)}</p>
 *   const title = "首页"        →  const title = __t("首页")
 *   tsxCode: `<KouButton>…`    →  tsxCode: __code(`<KouButton>…`)
 */
export interface Message {
  text: string;
  /** Code behind {0}, {1}…, to help whoever translates it */
  args: string[];
}

export interface Transformed {
  code: string;
  messages: Message[];
}

/** Chinese characters and full-width punctuation */
export const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;
const HELPERS = "virtual:kou-i18n";
/** Consts and properties that hold source code, which is translated piece by piece */
const CODE_NAME = /^(tsxCode|cssCode|importStatement|[A-Z_]+_CODE)$/;
const jsxText = (raw: string) => {
  const lines = raw.split("\n");
  return lines
    .map((line, i) => (i > 0 ? line.trimStart() : line))
    .map((line, i) => (i < lines.length - 1 ? line.trimEnd() : line))
    .filter((line, i) => line !== "" || (lines.length === 1 && i === 0))
    .join(" ")
    .replaceAll("&nbsp;", "\u00a0")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
};

export function codeMessages(code: string): string[] {
  return [...code.matchAll(CODE_TEXT)].map((m) => trimCode(m[0])[2]).filter((text) => CJK.test(text));
}

export function transform(source: string, fileName: string): Transformed | null {
  if (!CJK.test(source)) return null;
  const kind = fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
  const messages: Message[] = [];

  const note = (text: string, args: readonly string[] = []) => {
    messages.push({ text, args: args.map((arg) => arg.replace(/\s+/g, " ").slice(0, 80)) });
    return JSON.stringify(text);
  };
  /** Outer spaces stay in the code, so they are not part of the key */
  const call = (raw: string, helper: "__t" | "__tn" = "__t", args: readonly string[] = [], argCode = args) => {
    const [, lead, text, tail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw) ?? ["", "", raw, ""];
    const body = `${helper}(${[note(text, args), ...argCode].join(", ")})`;
    if (helper === "__tn") return body;
    return lead === "" && tail === "" ? body : `(${JSON.stringify(lead)} + ${body} + ${JSON.stringify(tail)})`;
  };

  const children = (node: ts.Node): string => {
    let out = "";
    let pos = node.getStart(file);
    ts.forEachChild(node, (child) => {
      const start = child.getStart(file);
      if (start < pos) return;
      out += source.slice(pos, start) + emit(child);
      pos = child.end;
    });
    return out + source.slice(pos, node.end);
  };

  const jsxChildren = (list: ts.NodeArray<ts.JsxChild>): string | null => {
    if (!list.some((child) => ts.isJsxText(child) && CJK.test(child.text))) return null;
    const blank = (child: ts.JsxChild) =>
      (ts.isJsxText(child) && jsxText(child.text).trim() === "" && child.text.includes("\n")) || (ts.isJsxExpression(child) && !child.expression);
    /** Icons and conditional parts around the text are not part of the sentence */
    const outside = (child: ts.JsxChild) => {
      if (ts.isJsxText(child)) return false;
      if (ts.isJsxSelfClosingElement(child)) return true;
      let jsx = false;
      const look = (node: ts.Node): void => {
        if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) jsx = true;
        else ts.forEachChild(node, look);
      };
      if (ts.isJsxExpression(child)) look(child);
      return jsx;
    };
    const parts = list.filter((child) => !blank(child));
    let from = 0;
    let to = parts.length;
    while (outside(parts[from])) from++;
    while (outside(parts[to - 1])) to--;
    let text = "";
    const args: string[] = [];
    const argCode: string[] = [];
    for (const part of parts.slice(from, to)) {
      if (ts.isJsxText(part)) {
        text += jsxText(part.text);
      } else if (ts.isJsxExpression(part) && part.expression && ts.isStringLiteral(part.expression)) {
        text += part.expression.text;
      } else {
        const inner = ts.isJsxExpression(part) && part.expression ? part.expression : part;
        text += `{${args.length}}`;
        args.push(inner.getText(file));
        argCode.push(emit(inner));
      }
    }
    const middle = `{${call(text, args.length > 0 ? "__tn" : "__t", args, argCode)}}`;
    return parts.slice(0, from).map(emit).join("") + middle + parts.slice(to).map(emit).join("");
  };

  const template = (node: ts.TemplateExpression) => {
    let text = node.head.text;
    const args: string[] = [];
    const argCode: string[] = [];
    node.templateSpans.forEach((span, i) => {
      text += `{${i}}${span.literal.text}`;
      args.push(span.expression.getText(file));
      argCode.push(emit(span.expression));
    });
    return call(text, "__t", args, argCode);
  };

  /** "共 " + n + " 条", which is what Vue templates compile to */
  const concat = (node: ts.BinaryExpression): string | null => {
    const parts: ts.Expression[] = [];
    const walk = (part: ts.Expression) => {
      if (ts.isBinaryExpression(part) && part.operatorToken.kind === ts.SyntaxKind.PlusToken) {
        walk(part.left);
        parts.push(part.right);
      } else parts.push(part);
    };
    walk(node);
    const first = parts.findIndex((part) => ts.isStringLiteralLike(part));
    if (first < 0 || !parts.some((part) => ts.isStringLiteralLike(part) && CJK.test(part.text))) return null;
    let text = "";
    const args: string[] = [];
    const argCode: string[] = [];
    const add = (shown: string, code: string) => {
      text += `{${args.length}}`;
      args.push(shown);
      argCode.push(code);
    };
    if (first > 0) add(parts.slice(0, first).map((p) => p.getText(file)).join(" + "), parts.slice(0, first).map(emit).join(" + "));
    for (const part of parts.slice(first)) {
      if (ts.isStringLiteralLike(part)) text += part.text;
      else add(part.getText(file), emit(part));
    }
    return args.length === 0 ? call(text) : call(text, "__t", args, argCode);
  };

  function emit(node: ts.Node): string {
    if (ts.isTypeNode(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isImportDeclaration(node)) {
      return node.getText(file);
    }
    if ((ts.isPropertyAssignment(node) || ts.isVariableDeclaration(node)) && node.initializer && CODE_NAME.test(node.name.getText(file))) {
      if (!CJK.test(node.initializer.getText(file))) return node.getText(file);
      const code = node.initializer.getText(file);
      for (const text of codeMessages(code)) note(text);
      return `${source.slice(node.getStart(file), node.initializer.getStart(file))}__code(${code})`;
    }
    if (ts.isPropertyAssignment(node) && !ts.isComputedPropertyName(node.name) && CJK.test(node.name.getText(file))) {
      return `[${call(node.name.text)}]: ${emit(node.initializer)}`;
    }
    if (ts.isStringLiteralLike(node) && CJK.test(node.text)) {
      const wrapped = call(node.text);
      return ts.isJsxAttribute(node.parent) ? `{${wrapped}}` : wrapped;
    }
    if (ts.isTemplateExpression(node) && [node.head, ...node.templateSpans.map((s) => s.literal)].some((part) => CJK.test(part.text))) {
      return template(node);
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const joined = concat(node);
      if (joined !== null) return joined;
    }
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      const inner = jsxChildren(node.children);
      if (inner !== null) {
        return ts.isJsxElement(node)
          ? emit(node.openingElement) + inner + node.closingElement.getText(file)
          : `<>${inner}</>`;
      }
    }
    return children(node);
  }

  const body = source.slice(0, file.getStart(file)) + emit(file);
  if (messages.length === 0) return null;
  return { code: `import { t as __t, tn as __tn, code as __code } from "${HELPERS}";${body}`, messages };
}
