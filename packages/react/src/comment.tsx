import type { ReactNode } from "react";
import { KouAvatar } from "./display.js";

export interface KouCommentProps {
  author: string;
  /** Address of a picture. The first character of the name is shown without one. */
  avatar?: string;
  time?: string;
  /** Beside the name, such as a role */
  note?: ReactNode;
  children: ReactNode;
  /** Small buttons below, such as a reply */
  actions?: ReactNode;
  /** More KouComment, shown one step to the right */
  replies?: ReactNode;
}

/** One remark with its author, and the replies to it */
export function KouComment({ author, avatar, time, note, children, actions, replies }: KouCommentProps) {
  return (
    <article aria-label={author} className="kou-comment">
      <KouAvatar name={author} src={avatar} size={28} />
      <div className="min-w-0 flex-1">
        <header>
          <b>{author}</b>
          {note ? <span>{note}</span> : null}
          {time ? <time className="kou-tabular">{time}</time> : null}
        </header>
        <div className="kou-comment-text">{children}</div>
        {actions ? <div className="kou-comment-actions">{actions}</div> : null}
        {replies ? <div className="kou-comment-replies">{replies}</div> : null}
      </div>
    </article>
  );
}
