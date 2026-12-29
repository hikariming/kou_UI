import { Fragment, createElement, useMemo, useState, type ReactNode } from "react";
import { parseMarkdown, type KouMdBlock, type KouMdInline } from "@kou-ui/tokens/markdown";
import { KouCopyButton, KouImage, KouSegmented, useKouLocale } from "./index.js";

export interface KouMarkdownBlock {
  text: string;
  /** false while the end of the block is still being written */
  complete: boolean;
}

export interface KouMarkdownProps {
  /** May grow while an answer arrives */
  text: string;
  /** Draws code blocks of a language yourself, such as mermaid, math or a chart */
  blocks?: Readonly<Record<string, (block: KouMarkdownBlock) => ReactNode>>;
  /** Makes [1] clickable. The index starts at 0. */
  onSource?: (index: number) => void;
  /** Pictures are loaded from their address. Return false to show a link instead. */
  allowImage?: (src: string) => boolean;
}

type Tools = Pick<KouMarkdownProps, "blocks" | "onSource" | "allowImage">;

const external = (href: string) => (/^(https?:)?\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

function Code({ lang, text }: { lang: string; text: string }) {
  return (
    <div className="kou-md-code">
      <div className="kou-md-bar"><span>{lang}</span><KouCopyButton text={text} /></div>
      <pre tabIndex={0}><code>{text}</code></pre>
    </div>
  );
}

function Svg({ text, src }: { text: string; src: string }) {
  const { t } = useKouLocale();
  const [view, setView] = useState<"picture" | "code">("picture");
  return (
    <div className="kou-md-code">
      <div className="kou-md-bar">
        <KouSegmented value={view} onChange={setView} options={[{ value: "picture", label: t("showPicture") }, { value: "code", label: t("showCode") }]} />
        <KouCopyButton text={text} />
      </div>
      {view === "picture" ? <div className="kou-md-svg"><KouImage src={src} alt="SVG" /></div> : <pre tabIndex={0}><code>{text}</code></pre>}
    </div>
  );
}

function inline(nodes: readonly KouMdInline[], tools: Tools): ReactNode[] {
  return nodes.map((node, idx) => {
    switch (node.type) {
      case "text":
        return <Fragment key={idx}>{node.text}</Fragment>;
      case "strong":
      case "em":
      case "del":
        return createElement(node.type, { key: idx }, inline(node.children, tools));
      case "code":
        return <code key={idx}>{node.text}</code>;
      case "break":
        return <br key={idx} />;
      case "link":
        return <a key={idx} href={node.href} {...external(node.href)}>{inline(node.children, { ...tools, allowImage: () => false })}</a>;
      case "image":
        if (tools.allowImage?.(node.src) === false) return <a key={idx} href={node.src} {...external(node.src)}>{node.alt || node.src}</a>;
        return <KouImage key={idx} src={node.src} alt={node.alt} />;
      case "source":
        return <button key={idx} type="button" className="kou-md-source kou-hit" onClick={() => tools.onSource?.(node.index)}>{node.index + 1}</button>;
    }
  });
}

function draw(nodes: readonly KouMdBlock[], tools: Tools): ReactNode[] {
  return nodes.map((node, idx) => {
    switch (node.type) {
      case "heading":
        // An answer sits inside a page that has its own title
        return createElement(`h${Math.min(node.level + 2, 6)}`, { key: idx, "data-level": node.level }, inline(node.children, tools));
      case "paragraph":
        return <p key={idx}>{inline(node.children, tools)}</p>;
      case "line":
        return <Fragment key={idx}>{inline(node.children, tools)}</Fragment>;
      case "code": {
        const own = tools.blocks && Object.hasOwn(tools.blocks, node.lang) ? tools.blocks[node.lang] : undefined;
        return own ? <Fragment key={idx}>{own({ text: node.text, complete: node.complete })}</Fragment> : <Code key={idx} lang={node.lang} text={node.text} />;
      }
      case "svg":
        return <Svg key={idx} text={node.text} src={node.src} />;
      case "quote":
        return <blockquote key={idx}>{draw(node.children, tools)}</blockquote>;
      case "rule":
        return <hr key={idx} />;
      case "list": {
        const items = node.items.map((item, n) => (
          <li key={n} data-task={item.checked === undefined ? undefined : true}>
            {item.checked === undefined ? null : <input type="checkbox" className="kou-checkbox" checked={item.checked} disabled readOnly />}
            {item.checked === undefined ? draw(item.children, tools) : <div>{draw(item.children, tools)}</div>}
          </li>
        ));
        return node.ordered ? <ol key={idx} start={node.start}>{items}</ol> : <ul key={idx}>{items}</ul>;
      }
      case "table":
        return (
          <div key={idx} className="kou-md-table" tabIndex={0}>
            <table>
              <thead><tr>{node.head.map((cell, n) => <th key={n} style={{ textAlign: node.align[n] ?? undefined }}>{inline(cell, tools)}</th>)}</tr></thead>
              <tbody>{node.rows.map((row, r) => <tr key={r}>{row.map((cell, n) => <td key={n} className={node.align[n] === "right" ? "kou-tabular" : undefined} style={{ textAlign: node.align[n] ?? undefined }}>{inline(cell, tools)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        );
    }
  });
}

/** Markdown drawn as elements: tables, code, pictures and SVG. HTML in the text is shown as text. */
export function KouMarkdown({ text, blocks, onSource, allowImage }: KouMarkdownProps) {
  const sources = Boolean(onSource);
  const nodes = useMemo(() => parseMarkdown(text, { sources }), [text, sources]);
  return <div className="kou-md">{draw(nodes, { blocks, onSource, allowImage })}</div>;
}
