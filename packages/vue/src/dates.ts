export const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"] as const;

export const pad = (value: number) => String(value).padStart(2, "0");
const toIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const fromIso = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};
export const addDays = (iso: string, days: number) => {
  const date = fromIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
};
/** Same day in another month, or that month's last day */
export const addMonths = (iso: string, months: number) => {
  const date = fromIso(iso);
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0);
  return toIso(new Date(last.getFullYear(), last.getMonth(), Math.min(date.getDate(), last.getDate())));
};
export const todayIso = () => toIso(new Date());
