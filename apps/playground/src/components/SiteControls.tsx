import { Moon, Sun } from "lucide-react";
import { KouAccentPicker, useKouTheme } from "@kou-ui/react";
import { LanguagePicker } from "./LanguagePicker.js";

/** Language, theme colours and light/dark, the same set on every site. */
export function SiteControls({ size = 28 }: { size?: number }) {
  const { mode, setMode } = useKouTheme();
  const label = mode === "dark" ? "切换到亮色" : "切换到暗色";
  const box = size >= 36 ? "kou-touch w-9 h-9" : "w-7 h-7";
  return (
    <>
      <LanguagePicker className={`kou-menu-item ${box}`} />
      <KouAccentPicker sidebar className={`kou-menu-item ${box}`} />
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setMode(mode === "dark" ? "light" : "dark")}
        className={`kou-menu-item ${box} inline-flex items-center justify-center cursor-pointer`}
      >
        {mode === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </>
  );
}
