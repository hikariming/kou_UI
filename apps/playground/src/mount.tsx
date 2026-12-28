import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { KouThemeProvider } from "@kou-ui/react";
import { componentLocale, loadLanguage } from "./i18n/runtime.js";
import "./styles.css";

/** Loads the language, then the site. Every site shares language and theme, so both carry over. */
export async function mount(load: () => Promise<ReactNode>) {
  const root = document.getElementById("root");
  if (!root) return;
  await loadLanguage();
  const site = await load();
  createRoot(root).render(
    <StrictMode>
      <KouThemeProvider defaultTheme="kou-light" locale={componentLocale()}>{site}</KouThemeProvider>
    </StrictMode>
  );
}
