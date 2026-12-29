import { useEffect, useState } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouAnchorItem {
  /** id of the element it leads to */
  id: string;
  label: string;
  /** 2 sits one step to the right */
  level?: 1 | 2;
}

export interface KouAnchorProps {
  items: readonly KouAnchorItem[];
  /** Name for screen readers */
  label?: string;
  /** Space kept free above a section, for a header that stays in place */
  offset?: number;
}

function scrollBox(el: HTMLElement): HTMLElement | null {
  for (let box = el.parentElement; box; box = box.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
  }
  return null;
}

/** Links to the sections of a long page; the one being read is marked. */
export function KouAnchor({ items, label, offset = 16 }: KouAnchorProps) {
  const { t } = useKouLocale();
  const [current, setCurrent] = useState(items[0]?.id);
  const ids = items.map((item) => item.id).join("\n");

  useEffect(() => {
    const update = (e?: Event) => {
      const found = ids.split("\n").map((id) => document.getElementById(id)).filter((el) => el !== null);
      if (found.length === 0 || (e?.target instanceof HTMLElement && !e.target.contains(found[0]))) return;
      const box = scrollBox(found[0]);
      const top = box?.getBoundingClientRect().top ?? 0;
      const page = box ?? document.documentElement;
      // At the very end the last section counts, even when it is too short to reach the top
      const atEnd = page.scrollTop > 0 && page.scrollHeight - page.scrollTop - page.clientHeight < 2;
      const passed = found.filter((el) => el.getBoundingClientRect().top - top <= offset + 8);
      setCurrent((atEnd ? found[found.length - 1] : passed[passed.length - 1] ?? found[0]).id);
    };
    update();
    // Scrolling does not bubble, so listen on the way down
    document.addEventListener("scroll", update, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", update, { capture: true });
  }, [ids, offset]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const box = scrollBox(el);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (box ?? window).scrollBy({ top: el.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0) - offset, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <nav aria-label={label ?? t("onThisPage")} className="kou-anchor">
      {items.map((item) => (
        <button key={item.id} type="button" aria-current={item.id === current ? "location" : undefined} data-level={item.level ?? 1} onClick={() => go(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
