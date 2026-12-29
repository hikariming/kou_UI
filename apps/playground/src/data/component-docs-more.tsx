import { useState } from "react";
import { KouButton, KouCarousel, KouCodeInput, KouComment, KouDescriptions, KouField, KouList, KouMention, KouSplit, KouTagInput, findMentions } from "@kou-ui/react";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({ prop, description, type, defaultVal });

const PEOPLE = [
  { value: "chen", label: "陈立", hint: "维修" },
  { value: "lin", label: "林可", hint: "质检" },
  { value: "zhou", label: "周远", hint: "生产" }
];

function TagInputDemo() {
  const [batches, setBatches] = useState<string[]>(["B-1201", "B-1202"]);
  return (
    <div className="max-w-md">
      <KouField label="批次号" hint="格式如 B-1203，最多 6 个">
        <KouTagInput value={batches} onChange={setBatches} max={6} validate={(tag) => /^B-\d{4}$/.test(tag)} />
      </KouField>
    </div>
  );
}

function MentionDemo() {
  const [text, setText] = useState("");
  const names = PEOPLE.filter((person) => findMentions(text, PEOPLE).includes(person.value)).map((person) => person.label);
  return (
    <div className="max-w-md">
      <KouField label="交接说明" hint={names.length > 0 ? `会通知：${names.join("、")}` : "输入 @ 选择同事"}>
        <KouMention value={text} onChange={setText} options={PEOPLE} />
      </KouField>
    </div>
  );
}

function CodeInputDemo() {
  const [code, setCode] = useState("");
  const wrong = code.length === 6 && code !== "246810";
  return (
    <KouField label="短信验证码" hint="示例验证码是 246810" error={wrong ? "验证码不对，请重新输入" : undefined}>
      <KouCodeInput value={code} onChange={setCode} aria-invalid={wrong} />
    </KouField>
  );
}

const ORDERS = [
  { id: "WO-1042", title: "支架焊接", note: "WO-1042", meta: "14:32" },
  { id: "WO-1043", title: "底座加工", note: "WO-1043", meta: "13:05" },
  { id: "WO-1044", title: "外壳喷涂", note: "WO-1044", meta: "11:47" }
];

function SplitDemo() {
  const [picked, setPicked] = useState(ORDERS[0]);
  return (
    <div className="h-64">
      <KouSplit
        defaultSize={42}
        min={30}
        max={70}
        first={<div className="pr-4"><KouList label="工单" items={ORDERS} selectedId={picked.id} onSelect={setPicked} /></div>}
        second={<div className="pl-6"><h3 className="pb-3 text-[13px] font-semibold">{picked.title}</h3><KouDescriptions columns={1} items={[{ label: "工单号", value: picked.id }, { label: "更新时间", value: picked.meta }]} /></div>}
      />
    </div>
  );
}

const STEPS = [
  { title: "断开电源", text: "按下急停，再把主开关转到 OFF。" },
  { title: "取下旧喷嘴", text: "等温度降到 40 °C 以下，逆时针拧下。" },
  { title: "装上新喷嘴", text: "拧紧后试焊 3 件，检查焊缝。" }
];

function CommentDemo() {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<readonly string[]>([]);
  const send = () => {
    setSent([...sent, text.trim()]);
    setText("");
    setReplying(false);
  };
  return (
    <div className="max-w-xl">
      <KouComment
        author="陈立"
        note="维修"
        time="14:32"
        actions={<KouButton size="sm" variant="ghost" onClick={() => setReplying(true)}>回复</KouButton>}
        replies={
          <>
            <KouComment author="林可" note="质检" time="14:40">试焊 3 件，焊缝正常。</KouComment>
            {sent.map((reply, idx) => <KouComment key={idx} author="周远" note="生产" time="14:52">{reply}</KouComment>)}
          </>
        }
      >
        1 号机器人的喷嘴已更换，请复检。
      </KouComment>
      {replying ? (
        <div className="mt-5 space-y-3 pl-10">
          <KouMention aria-label="回复" autoFocus value={text} onChange={setText} options={PEOPLE} rows={2} />
          <div className="flex gap-2">
            <KouButton size="sm" disabled={!text.trim()} onClick={send}>发送</KouButton>
            <KouButton size="sm" variant="ghost" onClick={() => setReplying(false)}>取消</KouButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export const MORE_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "tag-input",
    category: "录入与导航",
    name: "标签输入",
    enName: "KouTagInput",
    summary: "一个输入框里填多个值，可以整列粘贴。",
    importStatement: 'import { KouTagInput } from "@kou-ui/react";',
    whenToUse: ["批次号、邮箱、关键词等没有固定选项的多个值。", "值来自固定列表时，用多选下拉框。"],
    demos: [
      {
        id: "tag-input-demo",
        title: "填写批次号",
        description: "按回车或逗号添加。从表格里复制一列粘贴进来，会自动拆开；格式不对的会留在框里标红。",
        tsxCode: `<KouTagInput
  value={batches}
  onChange={setBatches}
  max={6}
  validate={(tag) => /^B-\\d{4}$/.test(tag)}
/>`,
        render: () => <TagInputDemo />
      }
    ],
    props: [
      row("value", "已添加的标签", "readonly string[]"),
      row("onChange", "标签改变时调用", "(next: string[]) => void"),
      row("validate", "返回 false 时不添加，文字留在框里并标红", "(tag: string) => boolean"),
      row("max", "最多几个", "number"),
      row("disabled", "禁用", "boolean", "false")
    ],
    tokens: ["--rule-strong", "--vp-well", "--accent-ink", "--mark-alert"]
  },
  {
    id: "mention",
    category: "录入与导航",
    name: "提及",
    enName: "KouMention",
    summary: "在文字里输入 @ 选择同事。",
    importStatement: 'import { KouMention, findMentions } from "@kou-ui/react";',
    whenToUse: ["交接说明、评论、备注里需要通知某个人。"],
    demos: [
      {
        id: "mention-demo",
        title: "交接说明",
        description: "输入 @ 后用上下键选择，回车确认。邮箱地址里的 @ 不会打开列表。",
        tsxCode: `<KouMention value={text} onChange={setText} options={people} />

// 保存时找出提到了谁
const ids = findMentions(text, people);`,
        render: () => <MentionDemo />
      }
    ],
    props: [
      row("value", "文字内容", "string"),
      row("onChange", "文字改变时调用", "(next: string) => void"),
      row("options", "可以提及的人或事物", "readonly KouSelectOption[]"),
      row("mark", "打开列表的符号", "string", '"@"'),
      row("findMentions", "从文字里找出提到了谁，返回他们的 value", "(text, options, mark?) => string[]")
    ],
    tokens: ["--rule-strong", "--accent-ink", "--vp-raised", "--shadow-pop"]
  },
  {
    id: "code-input",
    category: "录入与导航",
    name: "验证码输入",
    enName: "KouCodeInput",
    summary: "一位一格，支持粘贴和手机短信自动填入。",
    importStatement: 'import { KouCodeInput } from "@kou-ui/react";',
    whenToUse: ["短信或邮件验证码、设备配对码等固定长度的短码。"],
    demos: [
      {
        id: "code-input-demo",
        title: "短信验证码",
        description: "可以直接粘贴“246 810”，空格会自动去掉。",
        tsxCode: `<KouCodeInput value={code} onChange={setCode} onComplete={verify} aria-invalid={wrong} />`,
        render: () => <CodeInputDemo />
      }
    ],
    props: [
      row("value", "已输入的内容", "string"),
      row("onChange", "内容改变时调用", "(next: string) => void"),
      row("onComplete", "填满时调用", "(code: string) => void"),
      row("length", "位数", "number", "6"),
      row("letters", "是否也接受字母，自动转成大写", "boolean", "false")
    ],
    tokens: ["--rule-strong", "--accent-ink", "--accent-soft", "--mark-alert"]
  },
  {
    id: "split",
    category: "布局",
    name: "可拖动分栏",
    enName: "KouSplit",
    summary: "两块内容之间有一条可以拖动的线。",
    importStatement: 'import { KouSplit } from "@kou-ui/react";',
    whenToUse: ["左边列表、右边详情，或上面图纸、下面数据，宽窄由使用的人决定。", "手机上空间不够，改成先看列表、再打开详情。"],
    demos: [
      {
        id: "split-demo",
        title: "工单和详情",
        description: "拖动中间的线，或选中它后按方向键。双击恢复原来的宽度。",
        tsxCode: `<KouSplit defaultSize={42} min={30} max={70} first={<OrderList />} second={<OrderDetail />} />`,
        render: () => <SplitDemo />
      }
    ],
    props: [
      row("first / second", "两块内容", "ReactNode"),
      row("vertical", "改为上下排列，需要设定高度", "boolean", "false"),
      row("defaultSize", "第一块占的百分比，双击时恢复到这个值", "number", "50"),
      row("size", "由你控制百分比，比如要记住上次的宽度", "number"),
      row("onSizeChange", "拖动时调用", "(next: number) => void"),
      row("min / max", "第一块最小和最大的百分比", "number", "20 / 80")
    ],
    tokens: ["--rule-strong", "--accent-ink", "--accent-soft", "--vp-bg"]
  },
  {
    id: "carousel",
    category: "数据展示",
    name: "轮播",
    enName: "KouCarousel",
    summary: "一次看一页，可以滑动或点按钮翻页。",
    importStatement: 'import { KouCarousel } from "@kou-ui/react";',
    whenToUse: ["分步的操作说明、一组现场照片。", "不会自动播放，避免没看完就翻走。重要内容不要只放在后面几页。"],
    demos: [
      {
        id: "carousel-demo",
        title: "更换喷嘴",
        description: "手机上左右滑动，电脑上点箭头或短线。",
        tsxCode: `<KouCarousel label="更换喷嘴">
  {steps.map((step) => <Step key={step.title} {...step} />)}
</KouCarousel>`,
        render: () => (
          <div className="max-w-md">
            <KouCarousel label="更换喷嘴">
              {STEPS.map((step, idx) => (
                <div key={step.title} className="flex h-44 flex-col justify-between p-5" style={{ backgroundColor: "var(--vp-well)" }}>
                  <b className="kou-tabular text-3xl" style={{ color: "var(--accent-ink)" }}>{idx + 1}</b>
                  <div>
                    <h3 className="text-[15px] font-semibold">{step.title}</h3>
                    <p className="pt-1 text-[13px]" style={{ color: "var(--ink-2)" }}>{step.text}</p>
                  </div>
                </div>
              ))}
            </KouCarousel>
          </div>
        )
      }
    ],
    props: [
      row("label", "名称，读屏软件会读出来", "string"),
      row("children", "每个子元素是一页", "ReactNode")
    ],
    tokens: ["--rule-strong", "--accent-ink", "--ink-3", "--ctrl-radius"]
  },
  {
    id: "comment",
    category: "数据展示",
    name: "评论",
    enName: "KouComment",
    summary: "谁在什么时候说了什么，以及下面的回复。",
    importStatement: 'import { KouComment } from "@kou-ui/react";',
    whenToUse: ["工单、报告和图纸下的讨论。", "和助手对话时，用助手对话组件。"],
    demos: [
      {
        id: "comment-demo",
        title: "工单讨论",
        description: "回复放在 replies 里，会缩进显示。回复框用的是提及组件。",
        tsxCode: `<KouComment
  author="陈立"
  note="维修"
  time="14:32"
  actions={<KouButton size="sm" variant="ghost" onClick={reply}>回复</KouButton>}
  replies={<KouComment author="林可" time="14:40">焊缝正常。</KouComment>}
>
  1 号机器人的喷嘴已更换，请复检。
</KouComment>`,
        render: () => <CommentDemo />
      }
    ],
    props: [
      row("author", "作者", "string"),
      row("avatar", "头像地址，不填时显示名字的第一个字", "string"),
      row("time", "时间", "string"),
      row("note", "名字旁的说明，比如岗位", "ReactNode"),
      row("children", "评论内容", "ReactNode"),
      row("actions", "下方的小按钮", "ReactNode"),
      row("replies", "回复，里面放更多 KouComment", "ReactNode")
    ],
    tokens: ["--ink-1", "--ink-3", "--rule", "--accent-soft"]
  }
];
