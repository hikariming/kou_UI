import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useKouTheme } from "@kou-ui/react";
import { accentForMode, createThemeTokens } from "@kou-ui/tokens";
import { DISPATCH_MS, DispatchScene } from "./DispatchScene.js";
import { PROJECT_MS, ProjectScene } from "./ProjectScene.js";

const SCENES = [
  { id: "dispatch", label: "产线调度", ms: DISPATCH_MS, Scene: DispatchScene },
  { id: "project", label: "项目管理", ms: PROJECT_MS, Scene: ProjectScene }
] as const;
type SceneId = (typeof SCENES)[number]["id"];

function useVisible(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}

/** The dark screen on the home page: two real tools taking turns. Touch either and it is yours. */
export function HeroStage() {
  const [current, setCurrent] = useState<SceneId>("dispatch");
  const [run, setRun] = useState(0);
  const [auto, setAuto] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rootRef = useRef<HTMLDivElement>(null);
  const visible = useVisible(rootRef);
  const { accent } = useKouTheme();
  // Always dark, but with the accent the visitor picked
  const skin = useMemo(
    () => createThemeTokens({ sidebar: "#0e0f12", canvas: "#111317", accent: accentForMode(accent, "dark"), shellMode: "flush" }) as unknown as CSSProperties,
    [accent]
  );
  const playing = auto && visible;

  const start = (id: SceneId) => {
    setCurrent(id);
    setRun((value) => value + 1);
  };
  const play = (id: SceneId) => {
    start(id);
    setAuto(true);
  };

  return (
    <div ref={rootRef} style={skin} className="stage kou-on-canvas" aria-label="产品演示" role="region">
      <div className="h-11 pl-2.5 pr-2.5 flex items-stretch text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
        {SCENES.map(({ id, label, ms }) => (
          <button key={id} type="button" aria-pressed={id === current} onClick={() => play(id)} className="stage-tab">
            {label}
            {id === current ? (
              <span className="stage-tab-line">
                {auto ? <span key={run} style={{ animationDuration: `${ms}ms`, animationPlayState: playing ? "running" : "paused" }} /> : null}
              </span>
            ) : null}
          </button>
        ))}
        <div className="ml-auto flex items-center">
          <button
            type="button"
            onClick={() => (auto ? setAuto(false) : play(current))}
            aria-label={auto ? "暂停演示" : "播放演示"}
            className="kou-btn-ghost h-8 px-2.5 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {auto ? <Pause size={14} /> : <Play size={14} />}
            <span className="hidden sm:inline">{auto ? "暂停演示" : "播放演示"}</span>
          </button>
          {current === "dispatch" ? (
            <a href="./dispatch/" className="kou-btn-ghost h-8 px-2.5 hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap">
              打开调度台
              <ArrowUpRight size={14} />
            </a>
          ) : null}
        </div>
      </div>
      <div className="grid">
        {SCENES.map(({ id, Scene }, idx) => (
          <div key={id} inert={id !== current} className={`stage-scene ${id === current ? "is-current" : ""}`}>
            <Scene
              active={id === current}
              playing={playing && id === current}
              auto={auto}
              run={run}
              onTakeOver={() => setAuto(false)}
              onDone={() => start(SCENES[(idx + 1) % SCENES.length].id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
