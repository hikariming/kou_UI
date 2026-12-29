import type { KouSelectOption } from "./select.js";

export interface OptionListProps {
  id: string;
  options: readonly KouSelectOption[];
  active: number;
  onActive: (index: number) => void;
  onPick: (option: KouSelectOption) => void;
}

/** Suggestions under a text field. The focus stays in the field. */
export function OptionList({ id, options, active, onActive, onPick }: OptionListProps) {
  return (
    <ul id={id} role="listbox" className="list-none m-0 p-1 max-h-[280px] overflow-y-auto" onPointerDown={(e) => e.preventDefault()}>
      {options.map((option, idx) => (
        <li
          key={option.value}
          id={`${id}-${idx}`}
          ref={idx === active ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined}
          role="option"
          aria-selected={idx === active}
          aria-disabled={option.disabled || undefined}
          data-active={idx === active || undefined}
          onPointerMove={() => (idx === active ? undefined : onActive(idx))}
          onClick={() => onPick(option)}
          className="kou-option font-normal!"
        >
          <span className="flex-1 truncate">{option.label}</span>
          {option.hint ? <span className="text-xs kou-tabular" style={{ color: "var(--ink-3)" }}>{option.hint}</span> : null}
        </li>
      ))}
    </ul>
  );
}
