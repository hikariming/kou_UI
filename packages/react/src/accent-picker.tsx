import { useRef, useState } from "react";
import { KOU_ACCENTS, KOU_SIDEBARS, findAccent, findSidebar } from "@kou-ui/tokens";
import { KouPopup } from "./popup.js";
import { useKouTheme } from "./theme-context.js";
import { useKouLocale } from "./locale-context.js";

export interface KouAccentPickerProps {
  /** Also offer sidebar background colours */
  sidebar?: boolean;
  className?: string;
}

interface ColorSectionProps {
  title: string;
  customLabel: string;
  options: readonly { id: string; name: string; value: string; color: string }[];
  currentId: string | undefined;
  /** The colour on screen */
  color: string;
  /** The colour as chosen, before adjusting it for dark mode */
  value: string;
  onChange: (hex: string) => void;
}

function ColorSection({ title, customLabel, options, currentId, color, value, onChange }: ColorSectionProps) {
  const { t } = useKouLocale();
  const current = options.find((item) => item.id === currentId);
  return (
    <section aria-label={title}>
      <div className="px-1 pb-2 flex items-baseline justify-between gap-3">
        <span className="font-semibold">{title}</span>
        <span className="text-xs kou-tabular" style={{ color: "var(--ink-2)" }}>
          {current?.name ?? t("custom")} {color}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {options.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === currentId}
            onClick={() => onChange(item.value)}
            className="kou-accent-option"
          >
            <span className="kou-swatch w-7 h-7" style={{ backgroundColor: item.color }} />
            {item.name}
          </button>
        ))}
      </div>
      <label className="kou-btn-ghost relative mt-1 px-2 py-1.5 flex items-center justify-between gap-3 cursor-pointer">
        {customLabel}
        <span className="kou-swatch w-5 h-5" style={{ backgroundColor: current ? "transparent" : color }} />
        <input
          type="color"
          aria-label={customLabel}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </label>
    </section>
  );
}

/** Round button that changes the colours of the whole theme. Stays open, so colours can be compared. */
export function KouAccentPicker({ sidebar = false, className = "" }: KouAccentPickerProps) {
  const { t, nameOf } = useKouLocale();
  const theme = useKouTheme();
  const { mode, seeds } = theme;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const label = sidebar ? t("pickColors") : t("pickAccent");

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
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
          <div role="dialog" aria-label={label} className="w-[256px] p-3">
            <ColorSection
              title={t("accent")}
              customLabel={t("customAccent")}
              options={KOU_ACCENTS.map((item) => ({ id: item.id, name: nameOf(item.name), value: item.light, color: item[mode] }))}
              currentId={findAccent(theme.accent)?.id}
              color={seeds.accent}
              value={theme.accent}
              onChange={theme.setAccent}
            />
            {sidebar ? (
              <div className="mt-2 pt-3" style={{ borderTop: "1px solid var(--rule)" }}>
                <ColorSection
                  title={t("sidebarColor")}
                  customLabel={t("customSidebar")}
                  options={KOU_SIDEBARS.map((item) => ({
                    id: item.id,
                    name: nameOf((mode === "dark" && item.nameDark) || item.name),
                    value: item.light,
                    color: item[mode]
                  }))}
                  currentId={findSidebar(theme.sidebar)?.id}
                  color={seeds.sidebar}
                  value={theme.sidebar}
                  onChange={theme.setSidebar}
                />
              </div>
            ) : null}
          </div>
        </KouPopup>
      ) : null}
    </>
  );
}
