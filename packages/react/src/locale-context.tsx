import { createContext, useContext, type ReactNode } from "react";
import { createTranslator, zhCN, type KouLocale, type KouTranslator } from "@kou-ui/tokens";

const KouLocaleContext = createContext<KouLocale>(zhCN);

export interface KouLocaleProviderProps {
  locale: KouLocale;
  children: ReactNode;
}

/** Language of the built-in texts. KouThemeProvider does the same through its locale prop. */
export function KouLocaleProvider({ locale, children }: KouLocaleProviderProps) {
  return <KouLocaleContext.Provider value={locale}>{children}</KouLocaleContext.Provider>;
}

/** The language in use, with helpers for texts, dates and numbers */
export function useKouLocale(): KouTranslator {
  return createTranslator(useContext(KouLocaleContext));
}
