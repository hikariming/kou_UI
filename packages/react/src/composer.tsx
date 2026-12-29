import { useEffect, useRef, useState, type ReactNode } from "react";
import { KouSelect, type KouSelectOption } from "./select.js";
import { useKouLocale } from "./locale-context.js";

export interface KouDraft {
  text: string;
  files: readonly File[];
}

/** A choice next to the send button, such as the model or how long to think */
export interface KouComposerPicker {
  id: string;
  /** Name for screen readers */
  label: string;
  value: string;
  /** hint and note tell people what they choose */
  options: readonly KouSelectOption[];
  onChange: (next: string) => void;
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
  /** Text in the box, when you need to set it, for example from a template. Leave out both to let the box keep it. */
  text?: string;
  onTextChange?: (next: string) => void;
  /** Models, thinking effort and other choices before the send button */
  pickers?: readonly KouComposerPicker[];
  /** Above the text, inside the box, such as a quote or the open record */
  header?: ReactNode;
  /** Extra controls next to the attach button */
  children?: ReactNode;
  /** Extra controls right before the send button */
  actions?: ReactNode;
  /** Below the box, such as a note about mistakes */
  footer?: ReactNode;
}

const ICON = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function FileTag({ file, onRemove }: { file: File; onRemove: () => void }) {
  const { t } = useKouLocale();
  const [picture, setPicture] = useState<string>();
  useEffect(() => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPicture(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <li className={picture ? "kou-composer-picture" : "kou-chip inline-flex items-center gap-1.5 px-2 py-0.5 text-xs"}>
      {picture ? <img src={picture} alt={file.name} title={file.name} /> : <span className="max-w-52 truncate">{file.name}</span>}
      <button type="button" aria-label={t("removeFile", { name: file.name })} className="kou-hit cursor-pointer" onClick={onRemove}>×</button>
    </li>
  );
}

/** Message box: type, paste a screenshot, drop or pick files. Enter sends, Shift+Enter starts a new line. */
export function KouComposer({ onSend, busy = false, onStop, placeholder, attach = true, accept, maxFiles = 10, compact = false, text: givenText, onTextChange, pickers = [], header, children, actions, footer }: KouComposerProps) {
  const { t } = useKouLocale();
  const [ownText, setOwnText] = useState("");
  const text = givenText ?? ownText;
  const setText = (next: string) => {
    setOwnText(next);
    onTextChange?.(next);
  };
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

  const add = (list: Iterable<File>) => {
    // The file field is cleared right after this, which also empties its list
    const added = [...list];
    setFiles((now) => [...now, ...added].slice(0, maxFiles));
  };
  const send = () => {
    if (busy || empty) return;
    onSend({ text: text.trim(), files });
    setText("");
    setFiles([]);
  };

  const box = (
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
      {header ? <div className="kou-composer-header">{header}</div> : null}
      {files.length > 0 ? (
        <ul className="kou-composer-files">
          {files.map((file, idx) => (
            <FileTag key={`${file.name}-${file.lastModified}-${idx}`} file={file} onRemove={() => setFiles(files.filter((_, n) => n !== idx))} />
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
        <span className="kou-composer-gap" />
        {pickers.map((picker) => (
          <KouSelect key={picker.id} quiet aria-label={picker.label} title={picker.label} options={picker.options} value={picker.value} onChange={picker.onChange} className="kou-composer-picker" />
        ))}
        {actions}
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
  if (!footer) return box;
  return (
    <div>
      {box}
      <div className="kou-composer-footer">{footer}</div>
    </div>
  );
}
