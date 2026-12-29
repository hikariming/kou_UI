import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type TextareaHTMLAttributes } from "react";
import { mentionAt, type KouMentionQuery } from "@kou-ui/tokens";
import { OptionList } from "./option-list.js";
import { KouPopup } from "./popup.js";
import type { KouSelectOption } from "./select.js";

export interface KouMentionProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> {
  value: string;
  onChange: (next: string) => void;
  /** People or things to mention. Read them back from the text with findMentions. */
  options: readonly KouSelectOption[];
  /** The character that opens the list */
  mark?: string;
}

/** Text area that lists people once you type @ */
export function KouMention({ value, onChange, options, mark = "@", rows = 3, className = "", onKeyDown, onBlur, ...rest }: KouMentionProps) {
  const [at, setAt] = useState<KouMentionQuery | null>(null);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  const listId = useId();
  const query = at?.query.toLowerCase() ?? "";
  const found = at ? options.filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(query)).slice(0, 50) : [];
  const open = found.length > 0;

  // The new text puts the caret at the end; move it back behind the name
  useLayoutEffect(() => {
    if (caret.current === null) return;
    ref.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [value]);

  const look = (el: HTMLTextAreaElement) => {
    setAt(el.selectionStart === el.selectionEnd ? mentionAt(el.value, el.selectionStart, mark) : null);
    setActive(0);
  };
  const pick = (option: KouSelectOption) => {
    if (!at || option.disabled) return;
    const name = `${mark}${option.label} `;
    const rest = value.slice(at.start + mark.length + at.query.length).replace(/^ /, "");
    caret.current = at.start + name.length;
    setAt(null);
    onChange(value.slice(0, at.start) + name + rest);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (open && !e.nativeEvent.isComposing) {
      const handled = ["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(e.key);
      if (e.key === "ArrowDown") setActive((active + 1) % found.length);
      else if (e.key === "ArrowUp") setActive((active - 1 + found.length) % found.length);
      else if (e.key === "Enter" || e.key === "Tab") pick(found[active]);
      else if (e.key === "Escape") setAt(null);
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }
    onKeyDown?.(e);
  };

  return (
    <span className={`block ${className}`.trim()}>
      <textarea
        {...rest}
        ref={ref}
        rows={rows}
        value={value}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          onChange(e.target.value);
          look(e.target);
        }}
        onClick={(e) => look(e.currentTarget)}
        onKeyDown={onKey}
        onKeyUp={(e) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) look(e.currentTarget);
        }}
        onBlur={(e) => {
          setAt(null);
          onBlur?.(e);
        }}
        className="kou-input block w-full px-2.5 py-2 text-[13px] leading-relaxed resize-y"
      />
      {open ? (
        <KouPopup anchorRef={ref} onClose={() => setAt(null)}>
          <div className="w-60"><OptionList id={listId} options={found} active={active} onActive={setActive} onPick={pick} /></div>
        </KouPopup>
      ) : null}
    </span>
  );
}
