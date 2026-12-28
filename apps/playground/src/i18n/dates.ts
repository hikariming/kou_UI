import { createTranslator, type KouTranslator } from "@kou-ui/tokens";
import { componentLocale, language } from "./runtime.js";

const dates = (): KouTranslator => createTranslator(componentLocale());
const weekday = new Intl.DateTimeFormat(language, { weekday: "short" });
const compact = new Intl.NumberFormat(language, { notation: "compact" });

/** Short month names, starting with January */
export const monthNames = (): readonly string[] => dates().months;
/** "Mon" to "Sun"; 1 January 2024 was a Monday */
export const weekdayNames = (): string[] => Array.from({ length: 7 }, (_, i) => weekday.format(new Date(2024, 0, 1 + i)));
/** One or two letters each, for calendars */
export const weekdayLetters = (): readonly string[] => dates().weekdays;
export const monthTitle = (year: number, month: number): string => dates().formatMonth(year, month);
export const dayTitle = (iso: string): string => dates().formatDay(iso);
/** 860000 becomes "860K" or "86万" */
export const compactNumber = (value: number): string => compact.format(value);
