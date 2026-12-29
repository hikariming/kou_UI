import { useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { fitNumber, readNumber, stepNumber } from "@kou-ui/tokens";
import { useKouLocale } from "./locale-context.js";

export interface KouNumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"> {
  /** null while empty */
  value: number | null;
  onChange: (next: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Digits after the decimal point */
  precision?: number;
  /** Shown behind the number */
  unit?: string;
}

/** Number field. Arrow keys change it by one step, with Shift by ten; typing takes effect on Enter or on leaving. */
export function KouNumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  precision,
  unit,
  disabled,
  readOnly,
  className = "",
  onBlur,
  onKeyDown,
  ...rest
}: KouNumberInputProps) {
  const { t } = useKouLocale();
  const [draft, setDraft] = useState<string | null>(null);
  const rules = { min, max, precision };
  const typed = draft === null ? value : readNumber(draft);
  const locked = disabled || readOnly;

  const change = (next: number | null) => {
    setDraft(null);
    if (next !== value) onChange(next);
  };
  const commit = () => {
    if (draft === null || typed === undefined) return;
    change(typed === null ? null : fitNumber(typed, rules));
  };
  const nudge = (amount: number) => {
    if (!locked) change(stepNumber(typed ?? null, amount, rules));
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (e.key === "Enter") return commit();
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    nudge((e.key === "ArrowUp" ? step : -step) * (e.shiftKey ? 10 : 1));
  };
  const button = (label: string, amount: number, blocked: boolean, path: string) => (
    <button type="button" tabIndex={-1} aria-label={label} disabled={locked || blocked} onClick={() => nudge(amount)} className="kou-number-step">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );

  return (
    <div className={`kou-input kou-control kou-number ${className}`.trim()} data-disabled={disabled || undefined}>
      <input
        inputMode={min !== undefined && min >= 0 ? "decimal" : "text"}
        autoComplete="off"
        {...rest}
        type="text"
        role="spinbutton"
        aria-valuenow={typed ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-invalid={typed === undefined || rest["aria-invalid"] || undefined}
        disabled={disabled}
        readOnly={readOnly}
        value={draft ?? (value === null ? "" : precision === undefined ? String(value) : value.toFixed(precision))}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => {
          commit();
          onBlur?.(e);
        }}
        onKeyDown={onKey}
        className="kou-tabular"
      />
      {unit ? <span className="kou-number-unit">{unit}</span> : null}
      {button(t("decrease"), -step, value !== null && min !== undefined && value <= min, "M2.5 6h7")}
      {button(t("increase"), step, value !== null && max !== undefined && value >= max, "M2.5 6h7M6 2.5v7")}
    </div>
  );
}
