import { KouButton } from "@kou-ui/react";
import { NotifyProvider } from "../components/Notify.js";
import { Principles } from "../components/Principles.js";
import { WorkSample } from "../components/WorkSample.js";
import { InstallCommand } from "../framework.js";
import { openPage } from "../site.js";
import { HeroStage } from "../stage/HeroStage.js";

const GITHUB_URL = "https://github.com/hikariming/kou_UI";

export interface LandingPageProps {
  onOpenShowcase: () => void;
}

export function LandingPage({ onOpenShowcase }: LandingPageProps) {
  return (
    <div>
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <section className="pt-8 sm:pt-12 pb-7 sm:pb-9 flex flex-wrap items-end justify-between gap-x-12 gap-y-5 sm:gap-y-7">
          <h1 className="hero-title">
            给严肃工作
            <br />
            用的界面。
          </h1>
          <div className="lg:pb-2">
            <p className="text-base sm:text-lg" style={{ color: "var(--ink-2)" }}>
              面向工业、项目管理和企业后台的 React 与 Vue 组件库。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <KouButton variant="primary" className="!h-11 sm:!h-10 !px-5 !text-sm" onClick={onOpenShowcase}>
                查看效果
              </KouButton>
              <KouButton variant="ghost" className="!h-11 sm:!h-10 !text-sm" onClick={() => openPage("components/overview")}>
                组件文档
              </KouButton>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="kou-btn-ghost h-11 sm:h-10 px-4 inline-flex items-center text-sm font-medium">
                GitHub
              </a>
            </div>
            <div className="mt-4 hidden sm:block">
              <InstallCommand />
            </div>
          </div>
        </section>

        <HeroStage />
        {/* On phones the demo comes first */}
        <div className="mt-6 sm:hidden">
          <InstallCommand />
        </div>

        <section className="pt-16 sm:pt-32">
          <h2 className="section-title">近看，每个控件都能用</h2>
          <p className="mt-3 mb-9 text-base" style={{ color: "var(--ink-2)" }}>
            筛选、排序、翻页、选日期，这里都可以直接试。
          </p>
          <NotifyProvider>
            <WorkSample />
          </NotifyProvider>
        </section>

        <section className="py-16 sm:py-32">
          <h2 className="section-title">
            克制，柔和，经得起细看
          </h2>
          <p
            className="mt-4 mb-10 text-base leading-relaxed"
            style={{ color: "var(--ink-2)" }}
          >
            取京都的克制与柔和，取西泠印社方寸之间的章法，用在生产、财务、运维这些不能看错的地方。
          </p>
          <Principles />
        </section>

        <footer
          className="py-8 flex items-center justify-between text-sm"
          style={{ borderTop: "1px solid var(--rule)", color: "var(--ink-2)" }}
        >
          <span>kou_UI · MIT</span>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:underline">
            GitHub
          </a>
        </footer>
      </div>
    </div>
  );
}
