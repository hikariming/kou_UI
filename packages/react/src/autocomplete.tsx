import { useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { OptionList } from "./option-list.js";
import { KouPopup } from "./popup.js";
import type { KouSelectOption } from "./select.js";

export interface KouAutocompleteProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "list" | "onSelect"> {
  /** The text in the field; anything may be typed */
  value: string;
  onChange: (next: string) => void;
  /** Suggestions. Those containing the text are shown. */
  options: readonly KouSelectOption[];
  /** A suggestion was picked. The field shows its label. */
  onPick?: (option: KouSelectOption) => void;
  /** Set to false when the options come from a server that has filtered them already */
  filter?: boolean;
}

/** Text field with suggestions. For picking only from a list, use KouSelect with searchable. */
export function KouAutocomplete({ value, onChange, options, onPick, filter = true, className = "", onKeyDown, onBlur, ...rest }: KouAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const text = value.trim().toLowerCase();
  const found = (filter ? options.filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(text)) : options).slice(0, 50);
  const shown = open && found.length > 0;

  const pick = (option: KouSelectOption) => {
    if (option.disabled) return;
    setOpen(false);
    onChange(option.label);
    onPick?.(option);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!shown) {
        setOpen(true);
        setActive(0);
      } else setActive((active + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
    } else if (e.key === "Enter" && shown && found[active]) pick(found[active]);
    else if (e.key === "Escape" && shown) setOpen(false);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div ref={boxRef} className={`kou-input kou-control px-3 flex items-center text-[13px] ${className}`.trim()}>
      <input
        autoComplete="off"
        {...rest}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={shown ? listId : undefined}
        aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={onKey}
        onBlur={(e) => {
          setOpen(false);
          onBlur?.(e);
        }}
        className="flex-1 min-w-0 bg-transparent outline-none text-[13px]"
        style={{ color: "var(--ink-1)" }}
      />
      {shown ? (
        <KouPopup anchorRef={boxRef} onClose={() => setOpen(false)} matchWidth>
          <OptionList id={listId} options={found} active={active} onActive={setActive} onPick={pick} />
        </KouPopup>
      ) : null}
    </div>
  );
}
