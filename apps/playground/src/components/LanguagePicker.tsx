import { useRef, useState } from "react";
import { Languages } from "lucide-react";
import { KouPopup } from "@kou-ui/react";
import { LANGUAGES } from "../i18n/languages.js";
import { language, setLanguage } from "../i18n/runtime.js";

/** Lists every language in its own name and reopens the page in the chosen one. */
export function LanguagePicker({ className = "", iconSize = 15 }: { className?: string; iconSize?: number }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="切换语言"
        title="切换语言"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center justify-center cursor-pointer ${className}`.trim()}
      >
        <Languages size={iconSize} />
      </button>
      {open ? (
        <KouPopup
          anchorRef={triggerRef}
          onClose={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            setOpen(false);
            triggerRef.current?.focus();
          }}
        >
          <div role="dialog" aria-label="切换语言" className="w-[300px] p-2 grid grid-cols-2 gap-0.5">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                lang={item.code}
                aria-pressed={item.code === language}
                onClick={() => setLanguage(item.code)}
                className="kou-btn-ghost kou-touch px-2.5 h-8 text-left text-[13px] truncate cursor-pointer"
                style={item.code === language ? { color: "var(--accent)", fontWeight: 600 } : undefined}
              >
                {item.name}
              </button>
            ))}
          </div>
        </KouPopup>
      ) : null}
    </>
  );
}
