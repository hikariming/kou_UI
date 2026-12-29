import { Marked, type Token, type Tokens } from "marked";

/** Markdown as plain data. Drawing it as elements, never as HTML, keeps text from a model harmless. */
export type KouMdInline =
  | { type: "text"; text: string }
  | { type: "strong" | "em" | "del"; children: KouMdInline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: KouMdInline[] }
  | { type: "image"; src: string; alt: string }
  | { type: "source"; index: number }
  | { type: "break" };

export interface KouMdItem {
  /** Set for task lists */
  checked?: boolean;
  children: KouMdBlock[];
}

export type KouMdBlock =
  | { type: "heading"; level: number; children: KouMdInline[] }
  | { type: "paragraph" | "line"; children: KouMdInline[] }
  /** complete is false while the end of the block is still being written */
  | { type: "code"; lang: string; text: string; complete: boolean }
  | { type: "svg"; text: string; src: string }
  | { type: "quote"; children: KouMdBlock[] }
  | { type: "list"; ordered: boolean; start: number; items: KouMdItem[] }
  | { type: "table"; align: ("left" | "center" | "right" | null)[]; head: KouMdInline[][]; rows: KouMdInline[][][] }
  | { type: "rule" };

export interface KouMdOptions {
  /** Turns [1] into a reference to the first source */
  sources?: boolean;
}

const SVG = /^ {0,3}(<svg[\s>][\s\S]*?<\/svg>)[ \t]*(?:\n+|$)/i;
const marked = new Marked({
  gfm: true,
  extensions: [
    {
      name: "svg",
      level: "block",
      start: (text) => text.search(/<svg[\s>]/i),
      tokenizer(text) {
        const match = SVG.exec(text);
        return match ? { type: "svg", raw: match[0], text: match[1] } : undefined;
      }
    }
  ]
});

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", deg: "°", times: "×", hellip: "…", mdash: "—", ndash: "–" };

function decode(text: string): string {
  return text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]+));/gi, (whole, dec?: string, hex?: string, name?: string) => {
    if (name) return ENTITIES[name.toLowerCase()] ?? whole;
    const code = dec ? Number(dec) : parseInt(hex ?? "", 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/** The address if it is safe to open, otherwise undefined. Browsers ignore control characters inside a scheme. */
export function safeUrl(url: string, kind: "link" | "image"): string | undefined {
  const plain = decode(url).trim();
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(plain.replace(/[\u0000-\u0020\u007f]/g, ""))?.[1].toLowerCase();
  if (!scheme || scheme === "http" || scheme === "https") return plain;
  if (kind === "link") return scheme === "mailto" || scheme === "tel" ? plain : undefined;
  if (scheme === "blob") return plain;
  return /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i.test(plain) ? plain : undefined;
}

/** As an image source: a browser runs no scripts and loads nothing else from a picture. */
export function svgSource(svg: string): string {
  const full = /<svg[^>]*\sxmlns=/i.test(svg) ? svg : svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(full)}`;
}

function textNodes(text: string, options: KouMdOptions): KouMdInline[] {
  if (!options.sources) return [{ type: "text", text }];
  return text.split(/(\[\d{1,2}\])/).filter(Boolean).map((part) => {
    const number = /^\[(\d+)\]$/.exec(part);
    return number && Number(number[1]) > 0 ? { type: "source", index: Number(number[1]) - 1 } : { type: "text", text: part };
  });
}

function inline(tokens: readonly Token[] | undefined, options: KouMdOptions): KouMdInline[] {
  return (tokens ?? []).flatMap((token): KouMdInline[] => {
    const children = () => inline((token as Tokens.Generic).tokens, options);
    switch (token.type) {
      case "strong":
      case "em":
      case "del":
        return [{ type: token.type, children: children() }];
      case "codespan":
        return [{ type: "code", text: (token as Tokens.Codespan).text }];
      case "br":
        return [{ type: "break" }];
      case "link": {
        const href = safeUrl((token as Tokens.Link).href, "link");
        return href ? [{ type: "link", href, children: inline((token as Tokens.Link).tokens, {}) }] : children();
      }
      case "image": {
        const { href, text } = token as Tokens.Image;
        const src = safeUrl(href, "image");
        return src ? [{ type: "image", src, alt: decode(text) }] : [{ type: "text", text: decode(text) }];
      }
      case "html":
        return /^<br\s*\/?>$/i.test(token.raw.trim()) ? [{ type: "break" }] : [{ type: "text", text: token.raw }];
      case "text":
        return (token as Tokens.Text).tokens ? children() : textNodes(decode((token as Tokens.Text).text), options);
      case "escape":
        return [{ type: "text", text: decode((token as Tokens.Escape).text) }];
      default:
        return "text" in token && typeof token.text === "string" ? [{ type: "text", text: decode(token.text) }] : [];
    }
  });
}

function svgOrCode(text: string, lang: string, complete: boolean): KouMdBlock {
  const picture = /^(svg|xml|html)?$/i.test(lang) && /^\s*(<\?xml[^>]*>\s*)?<svg[\s>][\s\S]*<\/svg>\s*$/i.test(text);
  return picture ? { type: "svg", text, src: svgSource(text) } : { type: "code", lang, text, complete };
}

function blocks(tokens: readonly Token[], options: KouMdOptions): KouMdBlock[] {
  return tokens.flatMap((token): KouMdBlock[] => {
    switch (token.type) {
      case "heading":
        return [{ type: "heading", level: (token as Tokens.Heading).depth, children: inline(token.tokens, options) }];
      case "paragraph":
        return [{ type: "paragraph", children: inline(token.tokens, options) }];
      case "text":
        return [{ type: "line", children: inline([token], options) }];
      case "code": {
        const { raw, text, lang, codeBlockStyle } = token as Tokens.Code;
        const fence = /^ {0,3}(`{3,}|~{3,})/.exec(raw)?.[1];
        const last = raw.trimEnd().split("\n").slice(1).pop()?.trim() ?? "";
        const complete = codeBlockStyle === "indented" || (fence !== undefined && last.startsWith(fence) && /^(`+|~+)$/.test(last));
        return [svgOrCode(text, (lang ?? "").trim().split(/\s/)[0].toLowerCase(), complete)];
      }
      case "svg":
        return [svgOrCode((token as Tokens.Generic).text as string, "svg", true)];
      case "blockquote":
        return [{ type: "quote", children: blocks(token.tokens ?? [], options) }];
      case "list": {
        const { ordered, start, items } = token as Tokens.List;
        return [{
          type: "list",
          ordered,
          start: start === "" ? 1 : start,
          items: items.map((item) => ({
            ...(item.task ? { checked: Boolean(item.checked) } : {}),
            children: blocks(item.tokens.filter((part) => part.type !== "checkbox"), options)
          }))
        }];
      }
      case "table": {
        const { align, header, rows } = token as Tokens.Table;
        return [{ type: "table", align, head: header.map((cell) => inline(cell.tokens, options)), rows: rows.map((row) => row.map((cell) => inline(cell.tokens, options))) }];
      }
      case "hr":
        return [{ type: "rule" }];
      case "html":
        return token.raw.trim() && !/^<!--/.test(token.raw.trim()) ? [{ type: "paragraph", children: [{ type: "text", text: token.raw.trim() }] }] : [];
      default:
        return [];
    }
  });
}

/** Reads Markdown, also while it is still arriving */
export function parseMarkdown(text: string, options: KouMdOptions = {}): KouMdBlock[] {
  return blocks(marked.lexer(text), options);
}
