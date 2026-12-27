import { KouThemeStudio } from "@kou-ui/react";
import { AppPreview } from "../components/AppPreview.js";

export function ThemeLabPage() {
  return (
    <div className="px-4 sm:px-8 pt-8 pb-20 space-y-8">
      <h1 className="text-2xl font-semibold tracking-tight">自定义主题</h1>
      <KouThemeStudio defaultExpanded={true} />
      <AppPreview />
    </div>
  );
}
