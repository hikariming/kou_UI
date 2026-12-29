import { useEffect, useRef, useState } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouCopyButtonProps {
  /** What goes to the clipboard */
  text: string;
  /** "Copy" by default */
  label?: string;
}

/** Small button that copies a text and says so */
export function KouCopyButton({ text, label }: KouCopyButtonProps) {
  const { t } = useKouLocale();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1500);
  };
  return <button type="button" className="kou-quiet-button kou-hit" onClick={copy}><span aria-live="polite">{done ? t("copied") : label ?? t("copy")}</span></button>;
}
