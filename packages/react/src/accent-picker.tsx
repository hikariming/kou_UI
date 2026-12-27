import { useRef, useState } from "react";
import { KOU_ACCENTS, findAccent } from "@kou-ui/tokens";
import { KouPopup } from "./popup.js";
import { useKouTheme } from "./theme-context.js";

export interface KouAccentPickerProps {
  className?: string;
}

/** Round button that changes the accent colour of the whole theme. Stays open, so colours can be compared. */
export function KouAccentPicker({ className = "" }: KouAccentPickerProps) {
  const { accent, mode, seeds, setAccent } = useKouTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = findAccent(accent);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="选择主色"
        title="选择主色"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center justify-center cursor-pointer ${className}`.trim()}
      >
        <span className="kou-swatch w-4 h-4" style={{ backgroundColor: "var(--accent)" }} />
      </button>
      {open ? (
        <KouPopup
          anchorRef={triggerRef}
          onClose={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
            triggerRef.current?.focus();
          }}
        >
          <div role="dialog" aria-label="选择主色" className="w-[248px] p-3">
            <div className="px-1 pb-2 flex items-baseline justify-between gap-3">
              <span className="font-semibold">主色</span>
              <span className="text-xs kou-tabular" style={{ color: "var(--ink-2)" }}>
                {current?.name ?? "自定义"} {seeds.accent}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {KOU_ACCENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === current?.id}
                  onClick={() => setAccent(item.light)}
                  className="kou-accent-option"
                >
                  <span className="kou-swatch w-7 h-7" style={{ backgroundColor: item[mode] }} />
                  {item.name}
                </button>
              ))}
            </div>
            <label className="kou-btn-ghost relative mt-2 px-2 py-1.5 flex items-center justify-between gap-3 cursor-pointer">
              自定义颜色
              <span className="kou-swatch w-5 h-5" style={{ backgroundColor: current ? "transparent" : "var(--accent)" }} />
              <input
                type="color"
                aria-label="自定义颜色"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </label>
          </div>
        </KouPopup>
      ) : null}
    </>
  );
}
