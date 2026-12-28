import {
  useEffect,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes
} from "react";

export interface KouFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  /** Replaces the hint. Also set aria-invalid on the control inside. */
  error?: string;
  className?: string;
  children: ReactNode;
}

export function KouField({
  label,
  required = false,
  hint,
  error,
  className = "",
  children
}: KouFieldProps) {
  return (
    <div className={`text-[13px] min-w-0 ${className}`.trim()}>
      <label className="block">
        <span className="block pb-1.5 font-medium">
          {label}
          {required ? (
            <span aria-hidden="true" style={{ color: "var(--mark-alert)" }}>
              {" "}
              *
            </span>
          ) : null}
        </span>
        {children}
      </label>
      {error ? (
        <p role="alert" className="pt-1.5" style={{ color: "var(--mark-alert)" }}>
          {error}
        </p>
      ) : hint ? (
        <p className="pt-1.5" style={{ color: "var(--ink-2)" }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export type KouTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function KouTextarea({ className = "", rows = 3, ...rest }: KouTextareaProps) {
  return (
    <textarea
      rows={rows}
      className={`kou-input block w-full px-2.5 py-2 text-[13px] leading-relaxed resize-y ${className}`.trim()}
      {...rest}
    />
  );
}

export interface KouCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "onChange"> {
  checked: boolean;
  onChange: (next: boolean) => void;
  indeterminate?: boolean;
  /** Leave out and pass aria-label when the checkbox stands alone, e.g. in a table */
  label?: ReactNode;
}

export function KouCheckbox({
  checked,
  onChange,
  indeterminate = false,
  label,
  className = "",
  ...rest
}: KouCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={`kou-check inline-flex items-center gap-2 text-[13px] align-middle cursor-pointer ${className}`.trim()}
    >
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="kou-checkbox"
        {...rest}
      />
      {label}
    </label>
  );
}

export interface KouSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Read by screen readers; show the visible text next to the switch */
  label: string;
  disabled?: boolean;
}

export function KouSwitch({ checked, onChange, label, disabled = false }: KouSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="kou-hit relative w-8 h-[18px] shrink-0 rounded-full cursor-pointer transition-colors disabled:opacity-45"
      style={{ backgroundColor: checked ? "var(--accent)" : "var(--rule-strong)" }}
    >
      <span
        className="absolute top-[2px] left-[2px] w-3.5 h-3.5 rounded-full transition-transform"
        style={{
          backgroundColor: "#ffffff",
          transform: checked ? "translateX(14px)" : "none"
        }}
      />
    </button>
  );
}
