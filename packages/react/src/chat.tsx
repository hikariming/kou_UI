import { useEffect, useRef, type ReactNode } from "react";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface KouChatProps {
  /** KouChatMessage elements */
  children?: ReactNode;
  /** Shows that an answer is on its way */
  busy?: boolean;
  /** What is happening right now, instead of "Thinking" */
  status?: string;
  /** Name for screen readers */
  label?: string;
}

/** Scrolling list of messages. Follows new content until the reader scrolls up. The parent sets the height. */
export function KouChat({ children, busy = false, status, label }: KouChatProps) {
  const { t } = useKouLocale();
  const view = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  useEffect(() => {
    if (!content.current) return;
    const watcher = new ResizeObserver(() => {
      if (follow.current && view.current) view.current.scrollTop = view.current.scrollHeight;
    });
    watcher.observe(content.current);
    return () => watcher.disconnect();
  }, []);

  // A new question always brings the reader back to the end
  useEffect(() => {
    if (!busy || !view.current) return;
    follow.current = true;
    view.current.scrollTop = view.current.scrollHeight;
  }, [busy]);

  return (
    <div
      ref={view}
      role="log"
      aria-label={label ?? t("chat")}
      aria-busy={busy}
      tabIndex={0}
      className="kou-chat"
      onScroll={(e) => {
        const { scrollHeight, scrollTop, clientHeight } = e.currentTarget;
        follow.current = scrollHeight - scrollTop - clientHeight < 40;
      }}
    >
      <div ref={content} className="space-y-6 pb-4">
        {children}
        {busy ? (
          <p role="status" className="kou-chat-status">
            <span aria-hidden="true" className="kou-chat-spinner" />
            {status || t("thinking")}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export interface KouChatFile {
  name: string;
  href?: string;
  /** Picture to show instead of the name */
  image?: string;
  /** Such as the size */
  note?: string;
}

export interface KouChatSource {
  name: string;
  /** Where in the source, such as a page */
  note?: string;
}

export interface KouChatMessageProps {
  from: "user" | "assistant";
  /** The text. Render Markdown yourself. */
  children?: ReactNode;
  files?: readonly KouChatFile[];
  /** What the assistant did before answering, folded away */
  steps?: readonly string[];
  /** Numbered from 1, in the order the text refers to them */
  sources?: readonly KouChatSource[];
  /** The open source */
  sourceIndex?: number;
  onSource?: (index: number) => void;
  /** Small text below, such as the model or the time */
  note?: ReactNode;
}

export function KouChatMessage({ from, children, files = [], steps = [], sources = [], sourceIndex, onSource, note }: KouChatMessageProps) {
  const { t } = useKouLocale();
  return (
    <article className="kou-chat-message" data-from={from}>
      {steps.length > 0 ? (
        <details className="kou-chat-steps">
          <summary>{t("chatSteps", { count: steps.length })}</summary>
          <ul>{steps.map((step, idx) => <li key={idx}>{step}</li>)}</ul>
        </details>
      ) : null}
      {children}
      {sources.length > 0 ? (
        <ol aria-label={t("sources")} className="kou-chat-sources">
          {sources.map((source, idx) => {
            const text = <><span className="kou-tabular">{idx + 1}</span> {source.name}{source.note ? ` · ${source.note}` : ""}</>;
            return (
              <li key={idx}>
                {onSource ? <button type="button" aria-pressed={idx === sourceIndex} className="kou-hit" onClick={() => onSource(idx)}>{text}</button> : text}
              </li>
            );
          })}
        </ol>
      ) : null}
      {files.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, idx) => {
            const body = file.image ? <img src={file.image} alt={file.name} className="max-h-40 rounded" /> : <>{file.name}{file.note ? <span style={{ color: "var(--ink-3)" }}>{file.note}</span> : null}</>;
            const look = "kou-chip inline-flex items-center gap-1.5 px-2 py-1 text-xs";
            return <li key={idx} className="max-w-full">{file.href ? <a href={file.href} className={look}>{body}</a> : <span className={look}>{body}</span>}</li>;
          })}
        </ul>
      ) : null}
      {note ? <div className="text-xs" style={{ color: "var(--ink-3)" }}>{note}</div> : null}
    </article>
  );
}

export interface KouChatActionProps {
  title: string;
  /** What exactly will change */
  children?: ReactNode;
  /** Shown instead of the buttons once decided */
  result?: ReactNode;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** The assistant wants to change something: list it and let the person decide. */
export function KouChatAction({ title, children, result, busy = false, onConfirm, onCancel }: KouChatActionProps) {
  const { t } = useKouLocale();
  return (
    <section aria-label={title} className="kou-card p-4 space-y-2">
      <div className="font-semibold">{title}</div>
      {children ? <div style={{ color: "var(--ink-2)" }}>{children}</div> : null}
      {result ? (
        <div role="status" style={{ color: "var(--ink-2)" }}>{result}</div>
      ) : (
        <div className="flex flex-wrap gap-2 pt-1">
          <KouButton loading={busy} onClick={onConfirm}>{t("runAction")}</KouButton>
          <KouButton variant="ghost" disabled={busy} onClick={onCancel}>{t("skipAction")}</KouButton>
        </div>
      )}
    </section>
  );
}

export interface KouSuggestionsProps {
  items: readonly string[];
  onPick: (text: string) => void;
}

/** Questions to start with */
export function KouSuggestions({ items, onPick }: KouSuggestionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((text) => <button key={text} type="button" className="kou-suggestion kou-hit" onClick={() => onPick(text)}>{text}</button>)}
    </div>
  );
}
