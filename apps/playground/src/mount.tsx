import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { KouThemeProvider } from "@kou-ui/react";
import "./styles.css";

/** Every site shares the theme, so light or dark carries over between them. */
export function mount(site: ReactNode) {
  const root = document.getElementById("root");
  if (!root) return;
  createRoot(root).render(
    <StrictMode>
      <KouThemeProvider defaultTheme="kou-light">{site}</KouThemeProvider>
    </StrictMode>
  );
}
