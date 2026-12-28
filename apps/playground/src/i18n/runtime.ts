import { Fragment, createElement, type ReactNode } from "react";
import { zhCN, type KouLocale } from "@kou-ui/tokens";
import { CODE_TEXT, trimCode } from "./code.js";
import { LANGUAGES, type LanguageCode } from "./languages.js";

const files = import.meta.glob<Record<string, string>>("./messages/*.json", { import: "default" });
const locales = import.meta.glob<Record<string, KouLocale>>("../../../../packages/tokens/dist/locales/*.js");
const STORAGE_KEY = "kou_ui_language";

let messages: Record<string, string> = {};
let locale: KouLocale = zhCN;

/** Language of the texts inside the components */
export const componentLocale = (): KouLocale => locale;

const isLanguage = (code: string | null): code is LanguageCode => LANGUAGES.some((item) => item.code === code);

/** The closest language the site has, for example "pt" and "pt-PT" both give pt-BR */
function closest(tag: string): LanguageCode | null {
  if (isLanguage(tag)) return tag;
  const lower = tag.toLowerCase();
  if (/^zh\b.*\b(tw|hk|mo|hant)\b/.test(lower)) return "zh-TW";
  const base = lower.split("-")[0];
  return LANGUAGES.find((item) => item.code.toLowerCase().split("-")[0] === base)?.code ?? null;
}

function remember(code: LanguageCode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // The address still carries the choice
  }
}

function detect(): LanguageCode {
  const asked = new URLSearchParams(window.location.search).get("lang");
  if (asked) {
    const match = closest(asked);
    if (match) {
      remember(match);
      return match;
    }
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // Storage can be blocked; the browser language still works
  }
  for (const tag of navigator.languages) {
    const match = closest(tag);
    if (match) return match;
  }
  return "en";
}

export const language: LanguageCode = detect();

/** Has to finish before any page code is loaded, because that code reads its text once. */
export async function loadLanguage(): Promise<void> {
  const file = files[`./messages/${language}.json`];
  const [words, module] = await Promise.all([file?.(), locales[`../../../../packages/tokens/dist/locales/${language}.js`]?.()]);
  messages = words ?? {};
  locale = module?.[language.replace("-", "")] ?? zhCN;
  document.documentElement.lang = language;
  document.title = t(document.title);
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = t(description.content);
}

/** Remembers the choice and reopens the same page in that language */
export function setLanguage(next: LanguageCode) {
  remember(next);
  const url = new URL(window.location.href);
  url.searchParams.set("lang", next);
  window.history.replaceState(null, "", url);
  window.location.reload();
}

const fill = (text: string, args: readonly unknown[]) => text.replace(/\{(\d+)\}/g, (_, i: string) => String(args[Number(i)]));

export function t(text: string, ...args: readonly unknown[]): string {
  return fill(messages[text] ?? text, args);
}

/** Like t, for sentences with elements inside */
export function tn(text: string, ...args: readonly ReactNode[]): ReactNode {
  const parts = (messages[text] ?? text).split(/\{(\d+)\}/);
  return parts.map((part, i) => createElement(Fragment, { key: i }, i % 2 === 1 ? args[Number(part)] : part));
}

/** Translates the text inside a code sample and leaves the code alone */
export function code(source: string): string {
  return source.replace(CODE_TEXT, (run) => {
    const [, lead, text, tail] = trimCode(run);
    return lead + (messages[text] ?? text) + tail;
  });
}
