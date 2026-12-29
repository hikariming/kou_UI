import { useRef, useState, type KeyboardEvent } from "react";
import { addTags, splitTags } from "@kou-ui/tokens";
import { useKouLocale } from "./locale-context.js";

export interface KouTagInputProps {
  value: readonly string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  /** The most tags allowed */
  max?: number;
  /** Return false to refuse a tag. It stays in the field, marked in red. */
  validate?: (tag: string) => boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

/** Type several values. Enter or a comma adds one, and a pasted list is split. For values from a list, use KouMultiSelect. */
export function KouTagInput({ value, onChange, placeholder, max, validate, disabled = false, className = "", ...rest }: KouTagInputProps) {
  const { t } = useKouLocale();
  const [text, setText] = useState("");
  const [refused, setRefused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (typed: string) => {
    const { tags, rejected } = addTags(value, splitTags(typed), { max, validate });
    if (tags.length > value.length) onChange(tags);
    setText(rejected.join(", "));
    setRefused(rejected.length > 0);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Backspace" && text === "" && value.length > 0) onChange(value.slice(0, -1));
    else if ((e.key === "Enter" || e.key === "," || e.key === "，") && text.trim()) add(text);
    else if (e.key !== "," && e.key !== "，") return;
    e.preventDefault();
  };

  return (
    <div
      data-disabled={disabled || undefined}
      className={`kou-input kou-multi ${className}`.trim()}
      onPointerDown={(e) => {
        if (e.target === inputRef.current) return;
        e.preventDefault();
        inputRef.current?.focus();
      }}
    >
      {/* First in the markup, so clicking a field label reaches it and not a remove button */}
      <input
        ref={inputRef}
        aria-label={rest["aria-label"]}
        aria-invalid={rest["aria-invalid"] || refused || undefined}
        autoComplete="off"
        disabled={disabled}
        value={text}
        placeholder={value.length > 0 ? "" : placeholder ?? t("addTag")}
        onChange={(e) => {
          setText(e.target.value);
          setRefused(false);
        }}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData("text");
          if (splitTags(pasted).length < 2) return;
          e.preventDefault();
          add(`${text}${pasted}`);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => {
          if (text.trim()) add(text);
        }}
      />
      {value.map((tag) => (
        <span key={tag} className="kou-tag">
          <span className="truncate">{tag}</span>
          <button type="button" tabIndex={-1} aria-label={t("removeFile", { name: tag })} disabled={disabled} onClick={() => onChange(value.filter((other) => other !== tag))}>×</button>
        </span>
      ))}
    </div>
  );
}
