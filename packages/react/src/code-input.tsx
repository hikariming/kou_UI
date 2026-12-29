import type { SyntheticEvent } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouCodeInputProps {
  value: string;
  onChange: (next: string) => void;
  /** Every place is filled */
  onComplete?: (code: string) => void;
  length?: number;
  /** Letters as well as digits. They become capitals. */
  letters?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

/** One field drawn as separate places, so pasting and filling in from a message work. */
export function KouCodeInput({ value, onChange, onComplete, length = 6, letters = false, disabled = false, autoFocus, className = "", ...rest }: KouCodeInputProps) {
  const { t } = useKouLocale();
  const toEnd = (e: SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    if (el.selectionStart !== el.value.length || el.selectionEnd !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
  };
  return (
    <div className={`kou-places ${className}`.trim()}>
      <input
        aria-label={rest["aria-label"] ?? t("verificationCode")}
        aria-invalid={rest["aria-invalid"] || undefined}
        autoComplete="one-time-code"
        autoCapitalize={letters ? "characters" : undefined}
        inputMode={letters ? "text" : "numeric"}
        spellCheck={false}
        autoFocus={autoFocus}
        disabled={disabled}
        value={value}
        onSelect={toEnd}
        onChange={(e) => {
          const next = (letters ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : e.target.value.replace(/\D/g, "")).slice(0, length);
          if (next === value) return;
          onChange(next);
          if (next.length === length) onComplete?.(next);
        }}
      />
      {Array.from({ length }, (_, idx) => (
        <span key={idx} aria-hidden="true" data-active={idx === Math.min(value.length, length - 1) || undefined} data-empty={idx >= value.length || undefined}>{value[idx]}</span>
      ))}
    </div>
  );
}
