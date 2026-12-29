import { useEffect, useRef, useState, type ReactNode } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouDraft {
  text: string;
  files: readonly File[];
}

export interface KouComposerProps {
  onSend: (draft: KouDraft) => void;
  /** An answer is on its way: typing stays possible, sending does not */
  busy?: boolean;
  /** Shows a stop button while busy */
  onStop?: () => void;
  /** Also the name for screen readers */
  placeholder?: string;
  /** Set to false when files are not supported */
  attach?: boolean;
  /** Limits the file dialog, like the accept attribute. Check dropped and pasted files yourself. */
  accept?: string;
  maxFiles?: number;
  /** One line, for a page where chatting is not the main thing */
  compact?: boolean;
  /** Extra controls next to the attach button */
  children?: ReactNode;
}

const ICON = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** Message box: type, paste a screenshot, drop or pick files. Enter sends, Shift+Enter starts a new line. */
export function KouComposer({ onSend, busy = false, onStop, placeholder, attach = true, accept, maxFiles = 10, compact = false, children }: KouComposerProps) {
  const { t } = useKouLocale();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<readonly File[]>([]);
  const [over, setOver] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const label = placeholder ?? t("chatPlaceholder");
  const empty = !text.trim() && files.length === 0;

  useEffect(() => {
    if (!area.current) return;
    area.current.style.height = "auto";
    area.current.style.height = `${area.current.scrollHeight}px`;
  }, [text]);

  const add = (list: Iterable<File>) => setFiles((now) => [...now, ...list].slice(0, maxFiles));
  const send = () => {
    if (busy || empty) return;
    onSend({ text: text.trim(), files });
    setText("");
    setFiles([]);
  };

  return (
    <form
      className="kou-composer"
      data-over={over || undefined}
      data-compact={compact || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      onDragOver={(e) => {
        if (!attach) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(e) => {
        if (!attach) return;
        e.preventDefault();
        setOver(false);
        add(e.dataTransfer.files);
      }}
    >
      {files.length > 0 ? (
        <ul className="kou-composer-files">
          {files.map((file, idx) => (
            <li key={idx} className="kou-chip inline-flex items-center gap-1.5 px-2 py-0.5 text-xs">
              <span className="max-w-52 truncate">{file.name}</span>
              <button type="button" aria-label={t("removeFile", { name: file.name })} className="kou-hit cursor-pointer" onClick={() => setFiles(files.filter((_, n) => n !== idx))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <textarea
        ref={area}
        rows={1}
        aria-label={label}
        placeholder={label}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => {
          if (!attach || e.clipboardData.files.length === 0) return;
          e.preventDefault();
          add(e.clipboardData.files);
        }}
        onKeyDown={(e) => {
          // While an input method is open, Enter picks a word. Safari only tells by code 229.
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          send();
        }}
      />
      <div className="kou-composer-tools">
        {attach ? (
          <>
            <button type="button" aria-label={t("addFiles")} title={t("addFiles")} className="kou-btn-ghost kou-touch kou-composer-button" onClick={() => picker.current?.click()}>
              <svg {...ICON}><path d="M13.5 7.5l-5.6 5.6a3.2 3.2 0 01-4.5-4.5l5.9-5.9a2.1 2.1 0 013 3l-5.8 5.8a1 1 0 01-1.5-1.4l5.2-5.2" /></svg>
            </button>
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              accept={accept}
              onChange={(e) => {
                add(e.target.files ?? []);
                e.target.value = "";
              }}
            />
          </>
        ) : null}
        {children}
        {busy && onStop ? (
          <button type="button" aria-label={t("stop")} title={t("stop")} className="kou-btn-secondary kou-touch kou-composer-button kou-composer-send" onClick={onStop}>
            <svg {...ICON}><rect x="4.5" y="4.5" width="7" height="7" rx="1" fill="currentColor" /></svg>
          </button>
        ) : (
          <button type="submit" aria-label={t("send")} title={t("send")} disabled={busy || empty} className="kou-btn-primary kou-touch kou-composer-button kou-composer-send">
            <svg {...ICON}><path d="M8 13V3M3.8 7.2L8 3l4.2 4.2" /></svg>
          </button>
        )}
      </div>
    </form>
  );
}
