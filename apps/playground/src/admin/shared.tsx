import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { KouInput } from "@kou-ui/react";

const numberFormat = new Intl.NumberFormat("zh-CN");
export const formatNumber = (value: number) => numberFormat.format(value);

export const PEOPLE: readonly string[] = ["陈宇", "林岚", "周越", "许知远", "沈知夏", "江临", "顾言"];
export const USER_NAME = "陈宇";
export const TODAY = "2026-12-26";

export function openDemo(page: string) {
  window.location.hash = page;
}

export { useNotify } from "../components/Notify.js";

/** Saves rows as a CSV file that Excel opens with Chinese text intact. */
export function downloadCsv(
  fileName: string,
  header: readonly string[],
  rows: readonly (readonly (string | number)[])[]
) {
  const cell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const text = [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function matches(query: string, ...fields: readonly string[]) {
  const q = query.trim().toLowerCase();
  return q === "" || fields.some((field) => field.toLowerCase().includes(q));
}

export function SearchBox({
  value,
  onChange,
  placeholder,
  className = "w-full sm:w-64"
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <KouInput
      value={value}
      onChange={(e) => onChange(e.target.value)}
      leadingIcon={<Search size={14} />}
      placeholder={placeholder}
      aria-label={placeholder}
      className={className}
    />
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 text-[13px]">{children}</div>;
}

/** Keeps short table text on one line so narrow screens scroll instead. */
export function Line({ strong = false, children }: { strong?: boolean; children: ReactNode }) {
  return <span className={`whitespace-nowrap ${strong ? "font-semibold" : ""}`}>{children}</span>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <span style={{ color: "var(--ink-2)" }}>{children}</span>;
}

/** Where a page's buttons go: the bar at the top of the sheet */
export const HeaderSlot = createContext<HTMLElement | null>(null);

export interface DemoPageProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function DemoPage({ title, description, actions, children }: DemoPageProps) {
  const slot = useContext(HeaderSlot);
  return (
    <div className="space-y-6">
      <h1 className="sr-only">{title}</h1>
      {actions && slot ? createPortal(actions, slot) : null}
      {description ? (
        <p className="text-[13px]" style={{ color: "var(--ink-2)" }}>
          {description}
        </p>
      ) : null}
      <div className="kou-stack space-y-8">{children}</div>
    </div>
  );
}
