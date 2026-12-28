import { zhCN } from "./locales/zh-CN.js";

export type KouMessageKey = keyof typeof zhCN.messages;
export type KouMessages = Readonly<Record<KouMessageKey, string>>;

/** Every text the components bring along themselves, in one language */
export interface KouLocale {
  /** BCP 47 tag, also used for dates, numbers and sorting */
  code: string;
  messages: KouMessages;
  /** Names of the preset colours and themes, by their Chinese name */
  names: Readonly<Record<string, string>>;
}

/** Fills placeholders such as {page} */
export function formatMessage(message: string, values: Readonly<Record<string, string | number>> = {}): string {
  return message.replace(/\{(\w+)\}/g, (hole, key: string) => String(values[key] ?? hole));
}

export interface KouTranslator {
  locale: KouLocale;
  t: (key: KouMessageKey, values?: Readonly<Record<string, string | number>>) => string;
  /** Translates the name of a preset colour or theme */
  nameOf: (name: string) => string;
  formatNumber: (value: number) => string;
  /** "December 2026" */
  formatMonth: (year: number, month: number) => string;
  /** "2026" */
  formatYear: (year: number) => string;
  /** "December 28", from YYYY-MM-DD */
  formatDay: (iso: string) => string;
  /** Short names, starting with January */
  months: readonly string[];
  /** One or two letters each, starting with Monday */
  weekdays: readonly string[];
}

const translators = new WeakMap<KouLocale, KouTranslator>();

export function createTranslator(locale: KouLocale): KouTranslator {
  const known = translators.get(locale);
  if (known) return known;
  const { code, messages, names } = locale;
  const dates = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(code, { ...options, calendar: "gregory" });
  const month = dates({ year: "numeric", month: "long" });
  const year = dates({ year: "numeric" });
  const day = dates({ month: "long", day: "numeric" });
  const shortMonth = dates({ month: "short" });
  const weekday = dates({ weekday: "narrow" });
  const translator: KouTranslator = {
    locale,
    t: (key, values) => formatMessage(messages[key] ?? zhCN.messages[key], values),
    nameOf: (name) => names[name] ?? name,
    formatNumber: (value) => value.toLocaleString(code),
    formatMonth: (y, m) => month.format(new Date(y, m, 1)),
    formatYear: (y) => year.format(new Date(y, 0, 1)),
    formatDay: (iso) => day.format(new Date(`${iso}T00:00:00`)),
    months: Array.from({ length: 12 }, (_, i) => shortMonth.format(new Date(2024, i, 1))),
    // 1 January 2024 was a Monday
    weekdays: Array.from({ length: 7 }, (_, i) => weekday.format(new Date(2024, 0, 1 + i)))
  };
  translators.set(locale, translator);
  return translator;
}
