import { computed, inject, provide, type ComputedRef, type InjectionKey } from "vue";
import { createTranslator, zhCN, type KouLocale, type KouTranslator } from "@kou-ui/tokens";

export const KOU_LOCALE_KEY: InjectionKey<ComputedRef<KouLocale>> = Symbol("kou-locale");

const DEFAULT = computed<KouLocale>(() => zhCN);

/** Sets the language below this component. KouThemeProvider does it through its locale prop. */
export function provideKouLocale(locale: () => KouLocale | undefined) {
  const parent = inject(KOU_LOCALE_KEY, DEFAULT);
  provide(KOU_LOCALE_KEY, computed(() => locale() ?? parent.value));
}

/** The language in use, with helpers for texts, dates and numbers. Call it in setup(). */
export function useKouLocale(): KouTranslator {
  const locale = inject(KOU_LOCALE_KEY, DEFAULT);
  const now = computed(() => createTranslator(locale.value));
  return {
    get locale() { return now.value.locale; },
    get months() { return now.value.months; },
    get weekdays() { return now.value.weekdays; },
    t: (key, values) => now.value.t(key, values),
    nameOf: (name) => now.value.nameOf(name),
    formatNumber: (value) => now.value.formatNumber(value),
    formatMonth: (year, month) => now.value.formatMonth(year, month),
    formatYear: (year) => now.value.formatYear(year),
    formatDay: (iso) => now.value.formatDay(iso)
  };
}
