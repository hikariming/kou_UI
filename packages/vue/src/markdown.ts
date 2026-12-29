import { computed, defineComponent, h, type PropType, type Slots, type VNodeChild } from "vue";
import { parseMarkdown, type KouMdBlock, type KouMdInline } from "@kou-ui/tokens/markdown";
import { KouCopyButton, KouImage } from "./index.js";
import MarkdownSvg from "./MarkdownSvg.vue";

interface Tools {
  slots: Slots;
  onSource?: (index: number) => void;
  allowImage?: (src: string) => boolean;
}

const external = (href: string) => (/^(https?:)?\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

function inline(nodes: readonly KouMdInline[], tools: Tools): VNodeChild[] {
  return nodes.map((node) => {
    switch (node.type) {
      case "text":
        return node.text;
      case "strong":
      case "em":
      case "del":
        return h(node.type, inline(node.children, tools));
      case "code":
        return h("code", node.text);
      case "break":
        return h("br");
      case "link":
        return h("a", { href: node.href, ...external(node.href) }, inline(node.children, { ...tools, allowImage: () => false }));
      case "image":
        if (tools.allowImage?.(node.src) === false) return h("a", { href: node.src, ...external(node.src) }, node.alt || node.src);
        return h(KouImage, { src: node.src, alt: node.alt });
      case "source":
        return h("button", { type: "button", class: "kou-md-source kou-hit", onClick: () => tools.onSource?.(node.index) }, String(node.index + 1));
    }
  });
}

function code(lang: string, text: string) {
  return h("div", { class: "kou-md-code" }, [
    h("div", { class: "kou-md-bar" }, [h("span", lang), h(KouCopyButton, { text })]),
    h("pre", { tabindex: 0 }, h("code", text))
  ]);
}

function draw(nodes: readonly KouMdBlock[], tools: Tools): VNodeChild[] {
  return nodes.map((node, idx): VNodeChild => {
    const key = `${idx}-${node.type}`;
    switch (node.type) {
      case "heading":
        // An answer sits inside a page that has its own title
        return h(`h${Math.min(node.level + 2, 6)}`, { key, "data-level": node.level }, inline(node.children, tools));
      case "paragraph":
        return h("p", { key }, inline(node.children, tools));
      case "line":
        return inline(node.children, tools);
      case "code": {
        const own = node.lang && node.lang !== "default" ? tools.slots[node.lang] : undefined;
        return own ? own({ text: node.text, complete: node.complete }) : code(node.lang, node.text);
      }
      case "svg":
        return h(MarkdownSvg, { key, text: node.text, src: node.src });
      case "quote":
        return h("blockquote", { key }, draw(node.children, tools));
      case "rule":
        return h("hr", { key });
      case "list":
        return h(node.ordered ? "ol" : "ul", { key, start: node.ordered ? node.start : undefined }, node.items.map((item) =>
          item.checked === undefined
            ? h("li", draw(item.children, tools))
            : h("li", { "data-task": true }, [h("input", { type: "checkbox", class: "kou-checkbox", checked: item.checked, disabled: true }), h("div", draw(item.children, tools))])
        ));
      case "table": {
        const align = (n: number) => ({ textAlign: node.align[n] ?? undefined });
        return h("div", { key, class: "kou-md-table", tabindex: 0 }, h("table", [
          h("thead", h("tr", node.head.map((cell, n) => h("th", { style: align(n) }, inline(cell, tools))))),
          h("tbody", node.rows.map((row) => h("tr", row.map((cell, n) => h("td", { class: node.align[n] === "right" ? "kou-tabular" : undefined, style: align(n) }, inline(cell, tools))))))
        ]));
      }
    }
  });
}

/**
 * Markdown drawn as elements: tables, code, pictures and SVG. HTML in the text is shown as text.
 * A slot named after a language draws its code blocks: #mermaid="{ text, complete }".
 */
export const KouMarkdown = defineComponent({
  name: "KouMarkdown",
  props: {
    /** May grow while an answer arrives */
    text: { type: String, required: true },
    /** Pictures are loaded from their address. Return false to show a link instead. */
    allowImage: Function as PropType<(src: string) => boolean>,
    /** Listen to @source to make [1] clickable. The index starts at 0. */
    onSource: Function as PropType<(index: number) => void>
  },
  setup(props, { slots }) {
    const nodes = computed(() => parseMarkdown(props.text, { sources: Boolean(props.onSource) }));
    return () => h("div", { class: "kou-md" }, draw(nodes.value, { slots, onSource: props.onSource, allowImage: props.allowImage }));
  }
});
