import { useState } from "react";
import { Search } from "lucide-react";
import {
  KouAlert,
  KouAvatar,
  KouBarChart,
  KouButton,
  KouCard,
  KouCheckbox,
  KouChip,
  KouCollapse,
  KouDateRangePicker,
  KouDonutChart,
  KouDrawer,
  KouDropdown,
  KouGauge,
  KouInput,
  KouKbd,
  KouLineChart,
  KouModal,
  KouMonochromeHeatmap,
  KouPagination,
  KouProgress,
  KouProgressRing,
  KouRadarChart,
  KouRadioGroup,
  KouRate,
  KouSegmented,
  KouSelect,
  KouSlider,
  KouSparkline,
  KouSteps,
  KouSwitch,
  KouTabs,
  KouTextarea,
  KouTimeline
} from "@kou-ui/react";
import { useNotify } from "../components/Notify.js";
import { monthNames } from "../i18n/dates.js";

const PEOPLE = ["陈宇", "林岚", "周越", "许知远"];

const MONTHS = monthNames();
const A = [120, 132, 101, 134, 190, 230, 210, 242, 256, 238, 271, 290];
const B = [90, 82, 91, 114, 130, 160, 172, 168, 190, 201, 195, 220];
const C = [40, 52, 61, 58, 72, 80, 95, 102, 99, 118, 126, 140];

export function ChartSamples() {
  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-10 gap-y-8">
        <KouCard title="折线图"><KouLineChart title="三组数据趋势" palette="series" labels={MONTHS} series={[{ name: "甲组", values: A }, { name: "乙组", values: B }, { name: "丙组", values: C }]} /></KouCard>
        <KouCard title="面积图"><KouLineChart title="单组数据趋势" labels={MONTHS} series={[{ name: "甲组", values: A }]} area /></KouCard>
        <KouCard title="分组柱状图"><KouBarChart title="两组数据对比" labels={MONTHS} series={[{ name: "甲组", values: A }, { name: "乙组", values: B }]} /></KouCard>
        <KouCard title="堆叠柱状图"><KouBarChart title="三组数据合计" stacked labels={MONTHS} series={[{ name: "甲组", values: A }, { name: "乙组", values: B }, { name: "丙组", values: C }]} /></KouCard>
        <KouCard title="环形图"><KouDonutChart title="占比" data={[{ label: "甲组", value: 420 }, { label: "乙组", value: 310 }, { label: "丙组", value: 220 }, { label: "丁组", value: 150 }, { label: "其他", value: 80 }]} /></KouCard>
        <KouCard title="雷达图"><KouRadarChart title="五项评分" labels={["速度", "质量", "文档", "支持", "易用"]} series={[{ name: "甲组", values: [90, 70, 60, 84, 75] }, { name: "乙组", values: [62, 88, 80, 58, 72] }]} /></KouCard>
        <KouCard title="热力图"><KouMonochromeHeatmap title="四周活跃度" caption="颜色越重越活跃" columnPrefix="第 " rows={[{ label: "第一周", levels: [1, 2, 3, 4, 3, 2, 1] }, { label: "第二周", levels: [2, 3, 4, 5, 4, 2, 1] }, { label: "第三周", levels: [2, 4, 5, 5, 4, 3, 2] }, { label: "第四周", levels: [1, 3, 4, 4, 5, 3, 1] }]} /></KouCard>
        <KouCard title="仪表与迷你图">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
            <KouGauge label="完成度" value={68} />
            <div className="space-y-5"><KouSparkline title="面积迷你图" values={A} /><KouSparkline title="柱状迷你图" values={B} type="bar" /></div>
          </div>
        </KouCard>
      </div>
    </>
  );
}

export function ElementSamples() {
  const notify = useNotify();
  const [tab, setTab] = useState<"one" | "two" | "three">("one");
  const [seg, setSeg] = useState<"day" | "week" | "month">("week");
  const [text, setText] = useState("");
  const [select, setSelect] = useState("a");
  const [range, setRange] = useState({ start: "", end: "" });
  const [check, setCheck] = useState(true);
  const [on, setOn] = useState(true);
  const [radio, setRadio] = useState<"a" | "b">("a");
  const [slide, setSlide] = useState(60);
  const [rate, setRate] = useState(4);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-10 gap-y-8">
        <KouCard title="按钮">
          <div className="flex flex-wrap items-center gap-3">
            <KouButton variant="primary" onClick={() => notify("点了主按钮")}>主按钮</KouButton>
            <KouButton onClick={() => notify("点了次要按钮")}>次要按钮</KouButton>
            <KouButton variant="ghost" onClick={() => notify("点了文字按钮")}>文字按钮</KouButton>
            <KouButton size="sm" onClick={() => notify("点了小按钮")}>小按钮</KouButton>
            <KouButton loading>加载中</KouButton>
            <KouButton disabled>不可用</KouButton>
          </div>
        </KouCard>
        <KouCard title="标签与头像">
          <div className="flex flex-wrap items-center gap-3">
            <KouChip>普通</KouChip><KouChip alertDot>异常</KouChip><KouChip mono>v1.2.0</KouChip><KouKbd>⌘K</KouKbd><KouProgressRing value={70} size={20} />
            {PEOPLE.map((name) => <KouAvatar key={name} name={name} />)}
          </div>
        </KouCard>
        <KouCard title="输入">
          <div className="space-y-4">
            <KouInput value={text} onChange={(e) => setText(e.target.value)} placeholder="输入框" aria-label="输入框" leadingIcon={<Search size={14} />} />
            <KouSelect aria-label="下拉框" value={select} onChange={setSelect} options={[{ value: "a", label: "选项一" }, { value: "b", label: "选项二" }]} />
            <KouDateRangePicker aria-label="日期范围" value={range} onChange={setRange} />
            <KouTextarea aria-label="多行输入" rows={2} placeholder="多行输入" />
          </div>
        </KouCard>
        <KouCard title="选择">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-6"><KouCheckbox checked={check} onChange={setCheck} label="勾选框" /><KouCheckbox checked={false} indeterminate onChange={() => {}} label="部分选中" /><KouSwitch label="开关" checked={on} onChange={setOn} /></div>
            <KouRadioGroup label="单选" value={radio} onChange={setRadio} options={[{ value: "a", label: "方案一" }, { value: "b", label: "方案二" }]} />
            <KouSlider label="滑块" value={slide} onChange={setSlide} />
            <KouRate label="评分" value={rate} onChange={setRate} />
          </div>
        </KouCard>
        <KouCard title="切换与分页">
          <div className="space-y-6">
            <KouTabs value={tab} onChange={setTab} items={[{ value: "one", label: "标签一", count: 8 }, { value: "two", label: "标签二" }, { value: "three", label: "标签三" }]} />
            <KouSegmented value={seg} onChange={setSeg} options={[{ value: "day", label: "按日" }, { value: "week", label: "按周" }, { value: "month", label: "按月" }]} />
            <KouPagination page={page} pageSize={10} total={86} onChange={setPage} />
          </div>
        </KouCard>
        <KouCard title="进度与步骤">
          <div className="space-y-6"><KouProgress label="进度" value={64} /><KouSteps direction="horizontal" current={1} items={[{ title: "提交" }, { title: "审核" }, { title: "完成" }]} /></div>
        </KouCard>
        <KouCard title="弹出层">
          <div className="flex flex-wrap gap-3">
            <KouButton onClick={() => setModal(true)}>弹窗</KouButton>
            <KouButton onClick={() => setDrawer(true)}>抽屉</KouButton>
            <KouDropdown label="下拉菜单" align="left" triggerClassName="kou-btn-secondary px-4 py-1.5 text-[13px] leading-5 font-medium" trigger="下拉菜单" items={[{ id: "copy", label: "复制", onSelect: () => notify("选了复制") }, { id: "delete", label: "删除", danger: true, onSelect: () => notify("选了删除") }]} />
            <KouButton onClick={() => notify("这是一条提示")}>提示</KouButton>
          </div>
        </KouCard>
        <KouCard title="提醒"><div className="space-y-3"><KouAlert title="有新版本可用">刷新页面后生效。</KouAlert><KouAlert tone="error" title="保存失败">请检查网络后重试。</KouAlert></div></KouCard>
        <KouCard title="折叠面板"><KouCollapse defaultOpenId="a" items={[{ id: "a", title: "怎样切换暗色模式？", content: "点右上角的月亮图标。" }, { id: "b", title: "可以改主题色吗？", content: "可以，在官网的“自定义主题”里选好颜色，再导出 CSS。" }]} /></KouCard>
        <KouCard title="时间线"><KouTimeline items={[{ title: "发布上线", time: "12-26" }, { title: "完成测试", time: "12-24" }, { title: "开始开发", time: "12-10" }]} /></KouCard>
      </div>
      <KouModal open={modal} onClose={() => setModal(false)} title="弹窗标题" footer={<KouButton variant="primary" onClick={() => setModal(false)}>知道了</KouButton>}>按 Esc 或点背景也可以关闭。</KouModal>
      <KouDrawer open={drawer} onClose={() => setDrawer(false)} title="抽屉标题"><p className="text-[13px]">适合查看详情或填写短表单。</p></KouDrawer>
    </>
  );
}
