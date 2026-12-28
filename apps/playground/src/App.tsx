import { useEffect, useMemo, useState } from "react";
import { AppWindow } from "lucide-react";
import {
  KouAppShell,
  KouCommandDialog,
  KouViewportHeader,
  useKouLocale,
  useKouTheme,
  type KouCommandItem
} from "@kou-ui/react";
import { ShowcaseDialog } from "./components/ShowcaseDialog.js";
import { SiteControls } from "./components/SiteControls.js";
import { ALL_COMPONENT_DOCS } from "./data/component-docs.js";
import { ComponentsDocsPage } from "./pages/ComponentsDocsPage.js";
import { DesignPhilosophyPage, type DesignChapter } from "./pages/DesignPhilosophyPage.js";
import { DevGuidePage, type GuideChapter } from "./pages/DevGuidePage.js";
import { IconsPage } from "./pages/IconsPage.js";
import { LandingPage } from "./pages/LandingPage.js";
import { ThemeLabPage } from "./pages/ThemeLabPage.js";
import { currentPage, openPage, pageTitle, SITE_NAV } from "./site.js";

const GITHUB_URL = "https://github.com/hikariming/kou_UI";

export function App() {
  const [page, setPage] = useState(currentPage);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [showcaseOpen, setShowcaseOpen] = useState(false);
  const { officialThemes, setMode } = useKouTheme();
  const { nameOf } = useKouLocale();

  useEffect(() => {
    const onHash = () => setPage(currentPage());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const commands = useMemo<readonly KouCommandItem[]>(
    () => [
      ...SITE_NAV.filter((item) => item.group === undefined).flatMap((item) =>
        (item.children ?? [item]).map((entry) => ({
          id: entry.id,
          group: item.children ? item.label : "页面",
          label: entry.label,
          icon: item.icon,
          onSelect: () => openPage(entry.id)
        }))
      ),
      {
        id: "showcase",
        group: "页面",
        label: "查看效果",
        icon: <AppWindow size={14} />,
        onSelect: () => setShowcaseOpen(true)
      },
      ...officialThemes.map((preset) => ({
        id: preset.id,
        group: "外观",
        label: nameOf(preset.name),
        onSelect: () => setMode(preset.mode)
      })),
      ...ALL_COMPONENT_DOCS.map((doc) => ({
        id: `components/${doc.id}`,
        group: "组件",
        label: `${doc.name} ${doc.enName}`,
        onSelect: () => openPage(`components/${doc.id}`)
      }))
    ],
    [officialThemes, setMode, nameOf]
  );

  const [section, chapter = ""] = page.split("/");
  const heading = pageTitle(page);
  const doc = section === "components" ? ALL_COMPONENT_DOCS.find((item) => item.id === chapter) : undefined;

  return (
    <>
      <KouAppShell
        pageKey={page}
        mobileActions={<SiteControls size={36} />}
        sidebar={{
          brandHref: "#home",
          navLabel: "主导航",
          items: SITE_NAV,
          activeId: page,
          onSelect: openPage,
          searchPlaceholder: "搜索",
          onOpenCommand: () => setCmdOpen(true),
          footer: (
            <div className="flex flex-wrap items-center justify-center gap-0.5">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="kou-menu-item mr-auto px-2.5 h-7 flex items-center">
                GitHub
              </a>
              <SiteControls />
            </div>
          )
        }}
      >
        {section === "home" ? (
          <LandingPage onOpenShowcase={() => setShowcaseOpen(true)} />
        ) : (
          <>
            <KouViewportHeader category={heading.parent} title={heading.title} meta={doc?.enName} />
            {section === "design" ? (
              <DesignPhilosophyPage chapter={chapter as DesignChapter} />
            ) : section === "icons" ? (
              <IconsPage />
            ) : section === "guide" ? (
              <DevGuidePage chapter={chapter as GuideChapter} />
            ) : section === "components" ? (
              <ComponentsDocsPage activeComponentId={chapter} onSelectComponent={(id) => openPage(`components/${id}`)} />
            ) : (
              <ThemeLabPage />
            )}
          </>
        )}
      </KouAppShell>
      <ShowcaseDialog open={showcaseOpen} onClose={() => setShowcaseOpen(false)} />
      <KouCommandDialog open={cmdOpen} onOpenChange={setCmdOpen} items={commands} />
    </>
  );
}
