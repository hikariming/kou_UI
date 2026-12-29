import { inject, type InjectionKey } from "vue";
import type { KouToastOptions } from "./types.js";

export type KouShowToast = (toast: string | KouToastOptions) => void;
export const KOU_TOAST_KEY: InjectionKey<KouShowToast> = Symbol("kou-toast");

/** Shows a short message at the bottom of the screen. Call it in setup(), below a KouToastProvider. */
export function useKouToast(): KouShowToast {
  const show = inject(KOU_TOAST_KEY);
  if (!show) throw new Error("useKouToast needs a <KouToastProvider> above it");
  return show;
}
