import { useId, useState, type ReactNode } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouRadioOption<T extends string> {
  value: T;
  label: ReactNode;
}

export interface KouRadioGroupProps<T extends string> {
  /** Name for screen readers */
  label: string;
  options: readonly KouRadioOption<T>[];
  value: T;
  onChange: (next: T) => void;
}

export function KouRadioGroup<T extends string>({
  label,
  options,
  value,
  onChange
}: KouRadioGroupProps<T>) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
      {options.map((option) => (
        <label key={option.value} className="kou-check inline-flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="kou-radio w-3.5 h-3.5 cursor-pointer"
            style={{ accentColor: "var(--accent)" }}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}

export interface KouSliderProps {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function KouSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1
}: KouSliderProps) {
  return (
    <div className="flex items-center gap-3 text-[13px]">
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="kou-range flex-1 min-w-0 cursor-pointer"
        style={{ accentColor: "var(--accent)" }}
      />
      <span className="w-9 text-right kou-tabular">{value}</span>
    </div>
  );
}

export interface KouRateProps {
  label: string;
  value: number;
  onChange?: (next: number) => void;
  max?: number;
}

/** Star rating. Read-only when onChange is missing. */
export function KouRate({ label, value, onChange, max = 5 }: KouRateProps) {
  const { t } = useKouLocale();
  return (
    <div role="group" aria-label={`${label}: ${value} / ${max}`} className="inline-flex gap-1">
      {Array.from({ length: max }, (_, idx) => (
        <button
          key={idx}
          type="button"
          aria-label={t("stars", { count: idx + 1 })}
          aria-pressed={idx < value}
          disabled={!onChange}
          onClick={() => onChange?.(idx + 1)}
          className="kou-star text-xl leading-none cursor-pointer disabled:cursor-default"
          style={{ color: idx < value ? "var(--accent)" : "var(--rule-strong)" }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export interface KouUploadProps {
  title?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: readonly File[]) => void;
}

/** Click or drop files. Uploading them is up to you. */
export function KouUpload({
  title,
  hint,
  accept,
  multiple = false,
  onFiles
}: KouUploadProps) {
  const { t } = useKouLocale();
  const [over, setOver] = useState(false);
  const send = (list: FileList | null) => {
    if (list && list.length > 0) onFiles(multiple ? [...list] : [list[0]]);
  };
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        send(e.dataTransfer.files);
      }}
      className="block px-6 py-8 text-center text-[13px] cursor-pointer focus-within:outline-2"
      style={{
        border: `1px dashed ${over ? "var(--accent)" : "var(--rule-strong)"}`,
        borderRadius: "var(--panel-radius)",
        backgroundColor: over ? "var(--accent-soft)" : "var(--vp-well)",
        outlineColor: "var(--accent)"
      }}
    >
      <input
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          send(e.target.files);
          e.target.value = "";
        }}
      />
      <span className="block font-medium">{title ?? t("uploadTitle")}</span>
      {hint ? <span style={{ color: "var(--ink-3)" }}>{hint}</span> : null}
    </label>
  );
}
