import { useEffect, useRef, useState } from "react";
import { KouAnchor, KouAutocomplete, KouButton, KouDescriptions, KouField, KouImage, KouProgress, KouWatermark } from "@kou-ui/react";
import { KouMarkdown } from "@kou-ui/react/markdown";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({ prop, description, type, defaultVal });

const picture = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#8b9097"/><rect y="205" width="640" height="215" fill="#7a7f87"/>${body}</svg>`)}`;
const seam = (color: string, from = 0, to = 640) => Array.from({ length: Math.ceil((to - from) / 16) }, (_, i) => `<ellipse cx="${from + i * 16 + 8}" cy="206" rx="13" ry="21" fill="${color}" stroke="#4a4e55" stroke-width="2"/>`).join("");
const PHOTOS = [
  { alt: "焊缝正常", src: picture(seam("#b4b9c0")) },
  { alt: "焊缝中断", src: picture(seam("#b4b9c0", 0, 260) + seam("#b4b9c0", 360)) },
  { alt: "焊缝有气孔", src: picture(`${seam("#b4b9c0")}<g fill="#2b2e33"><circle cx="300" cy="200" r="7"/><circle cx="330" cy="212" r="5"/><circle cx="352" cy="199" r="8"/></g>`) }
];

const REPORT = [
  "## 停机分析",
  "",
  "1 号机器人今天停机 **2 次**，共 `34` 分钟。",
  "",
  "1. 先检查冷却水流量",
  "2. 再更换焊枪喷嘴",
  "   - 备件在 A-03 货架",
  "",
  "- [x] 已通知维修",
  "- [ ] 恢复后试焊 3 件",
  "",
  "> 温度超过 80 °C 时不要手动复位。",
  "",
  "```python",
  "if temperature > 80:",
  '    robot.stop("overheat")',
  "```",
  "",
  '<svg viewBox="0 0 320 110" fill="none"><path d="M10 95H310M10 40H310" stroke="#d0d3d8"/><path d="M10 80L70 72 130 66 190 30 250 18 310 60" stroke="#b04c06" stroke-width="3"/></svg>'
].join("\n");
const CUSTOM = ["本周进度：", "", "```progress", "72", "```", "", "其他内容照常显示。"].join("\n");

function StreamDemo() {
  const [length, setLength] = useState(REPORT.length);
  const running = length < REPORT.length;
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => {
    if (!running) return;
    timer.current = setInterval(() => setLength((now) => Math.min(REPORT.length, now + 6)), 30);
    return () => clearInterval(timer.current);
  }, [running]);
  return (
    <div className="space-y-5">
      <KouButton size="sm" disabled={running} onClick={() => setLength(0)}>重新生成</KouButton>
      <div className="max-w-xl"><KouMarkdown text={REPORT.slice(0, length)} /></div>
    </div>
  );
}

const PARTS = [
  { value: "M-1003", label: "铸件毛坯", hint: "M-1003" },
  { value: "M-1010", label: "焊丝", hint: "M-1010" },
  { value: "M-1024", label: "焊枪喷嘴", hint: "M-1024" },
  { value: "M-2001", label: "密封圈", hint: "M-2001" }
];

function AutocompleteDemo() {
  const [part, setPart] = useState("");
  return (
    <div className="max-w-sm">
      <KouField label="物料" hint="可以选建议，也可以填新的名称">
        <KouAutocomplete value={part} onChange={setPart} options={PARTS} />
      </KouField>
    </div>
  );
}

const SECTIONS = [
  { id: "anchor-base", label: "基本信息", items: [{ label: "编号", value: "R-01" }, { label: "位置", value: "焊接车间" }, { label: "启用日期", value: "2024-03-18" }] },
  { id: "anchor-run", label: "运行数据", items: [{ label: "今日产量", value: "412" }, { label: "停机", value: "34 min" }, { label: "节拍", value: "58 s" }] },
  { id: "anchor-care", label: "保养记录", items: [{ label: "上次保养", value: "2026-12-01" }, { label: "下次保养", value: "2027-01-01" }, { label: "负责人", value: "陈立" }] }
];

function AnchorDemo() {
  return (
    <div className="flex gap-8">
      <div className="h-64 flex-1 overflow-y-auto pr-4 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="min-h-40">
            <h3 className="pb-3 text-[13px] font-semibold">{section.label}</h3>
            <KouDescriptions items={section.items} />
          </section>
        ))}
      </div>
      <div className="w-32 shrink-0"><KouAnchor items={SECTIONS} /></div>
    </div>
  );
}

export const RICH_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "markdown",
    category: "数据展示",
    name: "Markdown 内容",
    enName: "KouMarkdown",
    summary: "显示表格、代码、图片和 SVG，边生成边更新。",
    importStatement: 'import { KouMarkdown } from "@kou-ui/react/markdown";',
    whenToUse: ["显示助手的回答、说明文档或备注。", "内容不可信也可以用：HTML 只显示成文字，危险链接会去掉，SVG 里的脚本不会运行。"],
    demos: [
      {
        id: "markdown-demo",
        title: "一段完整的回答",
        description: "点“重新生成”，看内容逐字出现的样子。图片可以点开放大。",
        tsxCode: `<KouMarkdown text={answer} />`,
        render: () => <StreamDemo />
      },
      {
        id: "markdown-blocks",
        title: "接入自己的组件",
        description: "按代码块的语言名替换显示方式，可以接流程图、公式或图表。",
        tsxCode: `<KouMarkdown
  text={answer}
  blocks={{
    progress: ({ text }) => <KouProgress label="进度" value={Number(text)} />,
    mermaid: ({ text, complete }) => (complete ? <Mermaid code={text} /> : null)
  }}
/>`,
        render: () => <div className="max-w-md"><KouMarkdown text={CUSTOM} blocks={{ progress: ({ text }) => <KouProgress label="进度" value={Number(text)} /> }} /></div>
      }
    ],
    props: [
      row("text", "Markdown 文字，可以不断变长", "string"),
      row("blocks", "按语言名自己显示代码块", "Record<string, (block: { text: string; complete: boolean }) => ReactNode>"),
      row("onSource", "设置后 [1] 可以点击，序号从 0 开始", "(index: number) => void"),
      row("allowImage", "返回 false 时不加载图片，只显示链接。内容不可信时用来限制图片来源", "(src: string) => boolean")
    ],
    tokens: ["--accent-ink", "--accent-soft", "--vp-well", "--rule"]
  },
  {
    id: "image",
    category: "数据展示",
    name: "图片",
    enName: "KouImage",
    summary: "点开放大，可以缩放、旋转和翻页。",
    importStatement: 'import { KouImage } from "@kou-ui/react";',
    whenToUse: ["质检照片、现场照片、图纸等需要看清细节的图片。"],
    demos: [
      {
        id: "image-demo",
        title: "质检照片",
        description: "放大后用左右键翻页，加减键缩放，按住图片可以拖动。",
        tsxCode: `{photos.map((photo) => (
  <KouImage key={photo.src} {...photo} width={160} height={105} gallery={photos} />
))}`,
        render: () => <div className="flex flex-wrap gap-3">{PHOTOS.map((photo) => <KouImage key={photo.src} {...photo} width={160} height={105} gallery={PHOTOS} />)}</div>
      }
    ],
    props: [
      row("src", "图片地址", "string"),
      row("alt", "图片内容，读屏软件会读出来", "string"),
      row("width / height", "显示的大小", "number | string"),
      row("gallery", "放大后可以翻看的一组图片", "readonly KouPicture[]"),
      row("preview", "是否可以点开放大", "boolean", "true")
    ],
    tokens: ["--ctrl-radius", "--vp-well", "--rule-strong", "--ink-3"]
  },
  {
    id: "autocomplete",
    category: "录入与导航",
    name: "自动补全",
    enName: "KouAutocomplete",
    summary: "输入时给出建议，也可以填建议以外的内容。",
    importStatement: 'import { KouAutocomplete } from "@kou-ui/react";',
    whenToUse: ["大多填已有的名称，偶尔填新的。", "只能选已有的项时，用下拉框并打开搜索。"],
    demos: [
      {
        id: "autocomplete-demo",
        title: "填写物料",
        description: "名称和编号都能匹配。",
        tsxCode: `<KouAutocomplete value={part} onChange={setPart} options={parts} />`,
        render: () => <AutocompleteDemo />
      }
    ],
    props: [
      row("value", "输入框里的文字", "string"),
      row("onChange", "文字改变时调用", "(next: string) => void"),
      row("options", "建议", "readonly KouSelectOption[]"),
      row("onPick", "选中一条建议时调用", "(option: KouSelectOption) => void"),
      row("filter", "是否按文字筛选。建议由服务器筛好时设为 false", "boolean", "true")
    ],
    tokens: ["--rule-strong", "--accent-ink", "--vp-raised", "--shadow-pop"]
  },
  {
    id: "anchor",
    category: "录入与导航",
    name: "锚点导航",
    enName: "KouAnchor",
    summary: "在长页面里跳到某一节，并标出正在看哪一节。",
    importStatement: 'import { KouAnchor } from "@kou-ui/react";',
    whenToUse: ["详情页或设置页分成好几节，一屏放不下。"],
    demos: [
      {
        id: "anchor-demo",
        title: "设备详情",
        description: "滚动左边的内容，右边的标记会跟着变。",
        tsxCode: `<KouAnchor items={[{ id: "base", label: "基本信息" }, { id: "run", label: "运行数据" }]} />`,
        render: () => <AnchorDemo />
      }
    ],
    props: [
      row("items", "每一节的元素 id、名称和层级", "readonly KouAnchorItem[]"),
      row("offset", "跳转后上方留出的距离", "number", "16")
    ],
    tokens: ["--rule", "--accent-ink", "--ink-1", "--ink-2"]
  },
  {
    id: "watermark",
    category: "数据展示",
    name: "水印",
    enName: "KouWatermark",
    summary: "在内容上重复显示姓名、日期等文字。",
    importStatement: 'import { KouWatermark } from "@kou-ui/react";',
    whenToUse: ["图纸、报表等内部资料，提醒查看的人不要外传。水印只起提醒作用，不能防止复制。"],
    demos: [
      {
        id: "watermark-demo",
        title: "内部资料",
        description: "水印不影响点击和选择文字，颜色跟随主题。",
        tsxCode: `<KouWatermark text={["陈立", "2026-12-28"]}>{report}</KouWatermark>`,
        render: () => (
          <KouWatermark text={["陈立", "2026-12-28"]}>
            <div className="py-6"><KouDescriptions items={SECTIONS.flatMap((section) => section.items)} /></div>
          </KouWatermark>
        )
      }
    ],
    props: [
      row("text", "水印文字，可以有多行", "string | readonly string[]"),
      row("opacity", "深浅，0 到 1", "number", "0.09"),
      row("gap", "两个水印之间的距离", "number", "72"),
      row("children", "被覆盖的内容", "ReactNode")
    ],
    tokens: ["--ink-1"]
  }
];
