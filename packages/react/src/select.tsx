import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode
} from "react";
import { KouPopup } from "./popup.js";
import { useKouLocale } from "./locale-context.js";

export interface KouSelectOption {
  value: string;
  label: string;
  /** Before the label, in the list and on the button. An icon, avatar or progress ring. */
  icon?: ReactNode;
  /** Short grey text on the right */
  hint?: string;
  /** Second line in the list, for what the option means */
  note?: string;
  disabled?: boolean;
}

export interface KouSelectProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value" | "type" | "children"> {
  options: readonly KouSelectOption[];
  value: string;
  onChange: (next: string) => void;
  /** Shown while value is an empty string */
  placeholder?: string;
  /** Adds a search field above the list, for long lists */
  searchable?: boolean;
  /** Without a frame and only as wide as its text, for toolbars. Give it an aria-label. */
  quiet?: boolean;
}

/** Drop-down list. Works with arrow keys, Home, End, Enter, Escape and typing a label. */
export function KouSelect({
  options: all,
  value,
  onChange,
  placeholder,
  searchable = false,
  quiet = false,
  className = "",
  name,
  disabled,
  ...rest
}: KouSelectProps) {
  const { t } = useKouLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const listId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const selected = all.find((opt) => opt.value === value);
  const text = query.trim().toLowerCase();
  const options = text ? all.filter((opt) => `${opt.label} ${opt.hint ?? ""} ${opt.note ?? ""}`.toLowerCase().includes(text)) : all;

  const show = () => {
    const current = options.findIndex((opt) => opt.value === value);
    setActive(current >= 0 ? current : options.findIndex((opt) => !opt.disabled));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setQuery("");
    if (searchable) triggerRef.current?.focus();
  };
  const pick = (idx: number) => {
    const option = options[idx];
    if (!option || option.disabled) return;
    close();
    if (option.value !== value) onChange(option.value);
  };
  /** Nearest enabled option from idx in one direction */
  const seek = (idx: number, direction: 1 | -1) => {
    for (let i = idx; i >= 0 && i < options.length; i += direction) {
      if (!options[i].disabled) return setActive(i);
    }
  };

  useEffect(() => {
    if (!open) return;
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Tab") return close();
    const typing = e.target === searchRef.current;
    if (typing && ["Home", "End", " "].includes(e.key)) return;
    if (e.key === "ArrowDown") seek(active + 1, 1);
    else if (e.key === "ArrowUp") seek(active - 1, -1);
    else if (e.key === "Home") seek(0, 1);
    else if (e.key === "End") seek(options.length - 1, -1);
    else if (e.key === "Enter" || e.key === " ") pick(active);
    else if (e.key === "Escape") close();
    else if (!typing && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      const recent = e.timeStamp - typed.current.at < 700;
      const text = ((recent ? typed.current.text : "") + e.key).toLowerCase();
      typed.current = { text, at: e.timeStamp };
      const match = options.findIndex((opt) => !opt.disabled && opt.label.toLowerCase().startsWith(text));
      if (match >= 0) setActive(match);
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <span className={`relative ${quiet ? "inline-flex min-w-0" : "block"} ${className}`.trim()}>
      <button
        {...rest}
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        disabled={disabled}
        data-open={open || undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
        className={quiet ? "kou-quiet-button kou-select-quiet" : "kou-input kou-control w-full pl-3 pr-2.5 flex items-center gap-2 text-left cursor-pointer"}
      >
        {selected?.icon ? <span className="shrink-0">{selected.icon}</span> : null}
        <span className="flex-1 min-w-0 truncate" style={selected ? undefined : { color: "var(--ink-3)" }}>
          {selected?.label ?? placeholder ?? ""}
        </span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="kou-caret shrink-0">
          <path d="M3.5 5.25L7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      {open ? (
        <KouPopup anchorRef={triggerRef} onClose={() => {
          setOpen(false);
          setQuery("");
        }} matchWidth>
          {searchable ? (
            <input
              ref={searchRef}
              autoComplete="off"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={options[active] ? `${listId}-${active}` : undefined}
              aria-label={t("search")}
              placeholder={t("search")}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              className="kou-search"
            />
          ) : null}
          {options.length === 0 ? <div className="kou-no-match">{t("noMatch")}</div> : null}
          <ul ref={listRef} id={listId} role="listbox" hidden={options.length === 0} className="list-none m-0 p-1 max-h-[280px] overflow-y-auto">
            {options.map((opt, idx) => (
              <li
                key={opt.value}
                id={`${listId}-${idx}`}
                role="option"
                aria-selected={opt.value === value}
                aria-disabled={opt.disabled || undefined}
                data-active={idx === active || undefined}
                onPointerMove={() => (opt.disabled || idx === active ? undefined : setActive(idx))}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(idx)}
                className="kou-option"
              >
                {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
                <span className="flex-1 min-w-0">
                  <span className="block truncate">{opt.label}</span>
                  {opt.note ? <span className="block text-xs font-normal" style={{ color: "var(--ink-2)" }}>{opt.note}</span> : null}
                </span>
                {opt.hint ? <span className="text-xs kou-tabular" style={{ color: "var(--ink-3)" }}>{opt.hint}</span> : null}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="shrink-0" style={{ visibility: opt.value === value ? "visible" : "hidden", color: "var(--accent-ink)" }}>
                  <path d="M3 7.4l2.7 2.7L11 4.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
            ))}
          </ul>
        </KouPopup>
      ) : null}
    </span>
  );
}
