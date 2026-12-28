import type { Component } from "vue";
import { code as translateCode, componentLocale } from "../i18n/runtime.js";

const code = import.meta.glob<string>("./samples/*.vue", { query: "?raw", import: "default" });
const live = import.meta.glob<Component>("./samples/*.vue", { import: "default" });
const pathOf = (id: string) => `./samples/${id}.vue`;

export interface VueSample {
  code: string;
  /** Starts the sample inside an element and returns how to stop it */
  start: (el: HTMLElement) => () => void;
}

export const loadVueCode = async (id: string): Promise<string> => translateCode((await code[pathOf(id)]()).trim());

/** One sample per documented component. Vue itself is only downloaded when a sample is opened. */
export async function loadVueSample(id: string): Promise<VueSample> {
  const [source, component, { computed, createApp }, { KOU_LOCALE_KEY }] = await Promise.all([loadVueCode(id), live[pathOf(id)](), import("vue"), import("@kou-ui/vue")]);
  return {
    code: source,
    start(el) {
      const app = createApp(component);
      app.provide(KOU_LOCALE_KEY, computed(componentLocale));
      app.mount(el);
      return () => app.unmount();
    }
  };
}
