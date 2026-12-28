import { useEffect, useState } from "react";
import { ChartColumn, Blocks, Shapes } from "lucide-react";
import {
  KouAppShell,
  KouCard,
  KouDataTable,
  KouFocalMetric,
  KouForensicsSplit,
  KouViewportHeader,
  type KouNavItem
} from "@kou-ui/react";
import { NotifyProvider } from "../components/Notify.js";
import { SiteControls } from "../components/SiteControls.js";
import { DEMO_FORENSICS_ITEMS } from "../demo-data.js";
import { ChartSamples, ElementSamples } from "./samples.js";

const SECTIONS = [
  { id: "elements", label: "基础组件", icon: <Shapes size={14} /> },
  { id: "charts", label: "图表", icon: <ChartColumn size={14} /> },
  { id: "combined", label: "组合组件", icon: <Blocks size={14} /> }
] as const;

const ROWS = [
  { name: "首页", views: 24576, stay: 92 },
  { name: "产品介绍", views: 21402, stay: 138 },
  { name: "帮助中心", views: 18227, stay: 205 },
  { name: "价格", views: 15053, stay: 74 }
];

function CombinedSamples() {
  return (
    <div className="space-y-8">
      <KouCard title="核心指标">
        <KouFocalMetric
          caption="用户满意度"
          value="92.4"
          verdict="高于目标 90"
          verdictTone="neutral"
          summary="连续三个季度上升。"
          specs={[
            { label: "参与人数", value: "3,286" },
            { label: "推荐意愿", value: "68", note: "上季 61" },
            { label: "平均响应", value: "1.8 小时" }
          ]}
        />
      </KouCard>
      <KouCard title="数据表格">
        <KouDataTable
          rows={ROWS}
          getRowKey={(row) => row.name}
          columns={[
            { key: "name", header: "页面", render: (row) => row.name },
            { key: "views", header: "访问量", align: "right", sortValue: (row) => row.views, render: (row) => row.views.toLocaleString("zh-CN") },
            { key: "stay", header: "停留时间", align: "right", sortValue: (row) => row.stay, render: (row) => `${row.stay} 秒` }
          ]}
        />
      </KouCard>
      <KouCard title="问题与代码">
        <KouForensicsSplit queueTitle="点一行查看代码" items={DEMO_FORENSICS_ITEMS} />
      </KouCard>
    </div>
  );
}

const CONTENT = { elements: ElementSamples, charts: ChartSamples, combined: CombinedSamples };

/** Side menu built from the samples on the page, so it always matches them */
function useSampleNav() {
  const [items, setItems] = useState<readonly KouNavItem[]>(SECTIONS);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const cards = new Map<Element, string>();
    setItems(
      SECTIONS.map((section) => {
        const found = [...document.querySelectorAll(`#${section.id} .kou-section`)];
        const children = found.map((card, idx) => {
          card.id = `${section.id}-${idx + 1}`;
          cards.set(card, card.id);
          return { id: card.id, label: card.querySelector("h2")?.textContent ?? "" };
        });
        return { ...section, badge: children.length, children };
      })
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries.find((entry) => entry.isIntersecting);
        const id = top ? cards.get(top.target) : undefined;
        if (id) setActiveId(id);
      },
      { rootMargin: "-80px 0px -75% 0px" }
    );
    for (const card of cards.keys()) observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return { items, activeId };
}

export function GallerySite() {
  const { items, activeId } = useSampleNav();
  return (
    <NotifyProvider>
      <KouAppShell
        mobileActions={<SiteControls size={36} />}
        sidebar={{
          brandHref: "../",
          navLabel: "组件分类",
          items,
          activeId,
          onSelect: (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }),
          footer: (
            <div className="flex flex-wrap items-center justify-center gap-0.5">
              <a href="../#components/overview" className="kou-menu-item mr-auto max-w-[116px] px-2.5 leading-7 truncate">
                组件文档
              </a>
              <SiteControls />
            </div>
          )
        }}
      >
        <KouViewportHeader title="组件展示" meta="都可以直接操作" />
        <div className="kou-on-canvas px-4 sm:px-8 pb-20">
          <h1 className="sr-only">组件展示</h1>
          {SECTIONS.map((section) => {
            const Content = CONTENT[section.id];
            return (
              <section key={section.id} id={section.id} className="pt-8 gallery-section">
                <h2 className="pb-5 text-xl font-semibold tracking-tight">{section.label}</h2>
                <Content />
              </section>
            );
          })}
        </div>
      </KouAppShell>
    </NotifyProvider>
  );
}
