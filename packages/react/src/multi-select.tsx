import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { KouPopup } from "./popup.js";
import type { KouSelectOption } from "./select.js";
import { useKouLocale } from "./locale-context.js";

export interface KouMultiSelectProps {
  options: readonly KouSelectOption[];
  value: readonly string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

/** Pick several options and search them by typing. Backspace in the empty field removes the last one. */
export function KouMultiSelect({ options, value, onChange, placeholder, disabled = false, className = "", ...rest }: KouMultiSelectProps) {
  const { t } = useKouLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const text = query.trim().toLowerCase();
  const found = options.filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(text));

  const close = () => {
    setOpen(false);
    setQuery("");
  };
  const show = () => {
    if (open || disabled) return;
    setActive(0);
    setOpen(true);
  };
  const toggle = (option: KouSelectOption | undefined) => {
    if (!option || option.disabled) return;
    onChange(value.includes(option.value) ? value.filter((id) => id !== option.value) : [...value, option.value]);
  };

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Tab") return close();
    if (e.key === "Backspace" && query === "") {
      if (value.length > 0) onChange(value.slice(0, -1));
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!open) show();
      else if (found.length > 0) setActive((active + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
    } else if (e.key === "Enter") {
      if (open) toggle(found[active]);
      else show();
    } else if (e.key === "Escape" && open) close();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <span className={`relative block ${className}`.trim()}>
      <div
        ref={boxRef}
        data-open={open || undefined}
        data-disabled={disabled || undefined}
        className="kou-input kou-multi"
        onPointerDown={(e) => {
          if (e.target === inputRef.current) return;
          e.preventDefault();
          inputRef.current?.focus();
        }}
        onClick={show}
      >
        {/* First in the markup, so clicking a field label reaches it and not a remove button */}
        <input
          ref={inputRef}
          role="combobox"
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && found[active] ? `${listId}-${active}` : undefined}
          aria-label={rest["aria-label"]}
          aria-invalid={rest["aria-invalid"] || undefined}
          autoComplete="off"
          disabled={disabled}
          value={query}
          placeholder={value.length > 0 ? "" : placeholder ?? t("pickOption")}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        {value.map((id) => {
          const option = options.find((item) => item.value === id);
          const label = option?.label ?? id;
          return (
            <span key={id} className="kou-tag">
              <span className="truncate">{label}</span>
              <button
                type="button"
                tabIndex={-1}
                aria-label={t("removeFile", { name: label })}
                disabled={disabled || option?.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(value.filter((other) => other !== id));
                }}
              >
                ×
              </button>
            </span>
          );
        })}
      </div>
      {open ? (
        <KouPopup anchorRef={boxRef} onClose={close} matchWidth>
          {found.length === 0 ? <div className="kou-no-match">{t("noMatch")}</div> : null}
          <ul ref={listRef} id={listId} role="listbox" aria-multiselectable="true" hidden={found.length === 0} className="list-none m-0 p-1 max-h-[280px] overflow-y-auto">
            {found.map((option, idx) => (
              <li
                key={option.value}
                id={`${listId}-${idx}`}
                role="option"
                aria-selected={value.includes(option.value)}
                aria-disabled={option.disabled || undefined}
                data-active={idx === active || undefined}
                onPointerMove={() => (idx === active ? undefined : setActive(idx))}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => toggle(option)}
                className="kou-option"
              >
                <span aria-hidden="true" className="kou-tick" data-state={value.includes(option.value) ? "all" : "none"} />
                <span className="flex-1 truncate">{option.label}</span>
                {option.hint ? <span className="text-xs kou-tabular" style={{ color: "var(--ink-3)" }}>{option.hint}</span> : null}
              </li>
            ))}
          </ul>
        </KouPopup>
      ) : null}
    </span>
  );
}
