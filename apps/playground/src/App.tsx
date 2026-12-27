import { useCallback, useEffect, useMemo, useState } from "react";
import { Compass, Layers, Palette } from "lucide-react";
import {
  KouCommandDialog,
  KouThemeProvider,
  useKouTheme,
  type KouCommandItem
} from "@kou-ui/react";
import {
  PortalNavbar,
  type PortalSection
} from "./components/PortalNavbar.js";
import { LandingPage } from "./pages/LandingPage.js";
import { DesignPhilosophyPage } from "./pages/DesignPhilosophyPage.js";
import { DevGuidePage } from "./pages/DevGuidePage.js";
import {
  ALL_COMPONENT_DOCS,
  ComponentsDocsPage
} from "./pages/ComponentsDocsPage.js";
import { ThemeLabPage } from "./pages/ThemeLabPage.js";

function parseLocationHash(): { section: PortalSection; compId: string } {
  if (typeof window === "undefined") {
    return { section: "home", compId: "overview" };
  }
  const raw = window.location.hash.replace(/^#\/?/, "");
  if (!raw || raw === "home") return { section: "home", compId: "overview" };
  if (raw === "design") return { section: "design", compId: "overview" };
  if (raw === "guide") return { section: "guide", compId: "overview" };
  if (raw === "theme-lab") return { section: "theme-lab", compId: "overview" };
  if (raw.startsWith("components")) {
    const parts = raw.split("/");
    return { section: "components", compId: parts[1] || "overview" };
  }
  return { section: "home", compId: "overview" };
}

function OfficialPortalShell() {
  const initial = parseLocationHash();
  const [section, setSection] = useState<PortalSection>(initial.section);
  const [activeCompId, setActiveCompId] = useState<string>(initial.compId);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { officialThemes, setPreset } = useKouTheme();

  useEffect(() => {
    const onHash = () => {
      const next = parseLocationHash();
      setSection(next.section);
      setActiveCompId(next.compId);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigateSection = useCallback((target: PortalSection) => {
    setSection(target);
    if (typeof window !== "undefined") {
      window.location.hash = target === "components" ? `components/${activeCompId}` : target;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeCompId]);

  const jumpToComponent = useCallback((compId: string) => {
    setSection("components");
    setActiveCompId(compId);
    if (typeof window !== "undefined") {
      window.location.hash = `components/${compId}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const commandItems = useMemo<readonly KouCommandItem[]>(
    () => [
      {
        id: "sec-home",
        group: "门户",
        label: "品牌介绍首页 (扣 · 皇 · 工)",
        icon: <Compass size={14} />,
        onSelect: () => navigateSection("home")
      },
      {
        id: "sec-design",
        group: "门户",
        label: "设计理念与三原色 WCAG 算法总表",
        icon: <Compass size={14} />,
        onSelect: () => navigateSection("design")
      },
      {
        id: "sec-guide",
        group: "门户",
        label: "研发指南与 AI Agent 防走样 SKILL.md",
        icon: <Compass size={14} />,
        onSelect: () => navigateSection("guide")
      },
      {
        id: "sec-theme",
        group: "门户",
        label: "16×10×12 三原色实时主题工坊",
        shortcut: "T",
        icon: <Palette size={14} />,
        onSelect: () => navigateSection("theme-lab")
      },
      ...officialThemes.map((preset, idx) => ({
        id: `preset-${preset.id}`,
        group: "官方主题",
        label: `切换全站主题：${preset.name} (${preset.nameEn})`,
        shortcut: `⌘${idx + 1}`,
        icon: <Palette size={14} />,
        onSelect: () => setPreset(preset.id)
      })),
      ...ALL_COMPONENT_DOCS.map((doc) => ({
        id: `comp-${doc.id}`,
        group: "组件文档",
        label: `${doc.name} · ${doc.enName}`,
        icon: <Layers size={14} />,
        onSelect: () => jumpToComponent(doc.id)
      }))
    ],
    [navigateSection, jumpToComponent, officialThemes, setPreset]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <PortalNavbar
        activeSection={section}
        onNavigate={navigateSection}
        onOpenCommand={() => setCmdOpen(true)}
      />

      <div className="flex-1">
        {section === "home" ? (
          <LandingPage
            onNavigate={navigateSection}
            onJumpComponent={jumpToComponent}
          />
        ) : section === "design" ? (
          <DesignPhilosophyPage />
        ) : section === "guide" ? (
          <DevGuidePage />
        ) : section === "components" ? (
          <ComponentsDocsPage
            activeComponentId={activeCompId}
            onSelectComponent={jumpToComponent}
          />
        ) : (
          <ThemeLabPage onOpenCommand={() => setCmdOpen(true)} />
        )}
      </div>

      <KouCommandDialog
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        items={commandItems}
      />
    </div>
  );
}

export function App() {
  return (
    <KouThemeProvider defaultTheme="kyoto-vermilion">
      <OfficialPortalShell />
    </KouThemeProvider>
  );
}
