<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useKouLocale } from "./locale.js";
import type { KouAnchorItem } from "./types.js";

const { items, offset = 16 } = defineProps<{
  items: readonly KouAnchorItem[];
  /** Name for screen readers */
  label?: string;
  /** Space kept free above a section, for a header that stays in place */
  offset?: number;
}>();
const { t } = useKouLocale();
const current = ref(items[0]?.id);

function scrollBox(el: HTMLElement): HTMLElement | null {
  for (let box = el.parentElement; box; box = box.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
  }
  return null;
}
function update(e?: Event) {
  const found = items.map((item) => document.getElementById(item.id)).filter((el) => el !== null);
  if (found.length === 0 || (e?.target instanceof HTMLElement && !e.target.contains(found[0]))) return;
  const box = scrollBox(found[0]);
  const top = box?.getBoundingClientRect().top ?? 0;
  const page = box ?? document.documentElement;
  // At the very end the last section counts, even when it is too short to reach the top
  const atEnd = page.scrollTop > 0 && page.scrollHeight - page.scrollTop - page.clientHeight < 2;
  const passed = found.filter((el) => el.getBoundingClientRect().top - top <= offset + 8);
  current.value = (atEnd ? found[found.length - 1] : passed[passed.length - 1] ?? found[0]).id;
}
function go(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const box = scrollBox(el);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  (box ?? window).scrollBy({ top: el.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0) - offset, behavior: calm ? "auto" : "smooth" });
}
onMounted(() => {
  update();
  // Scrolling does not bubble, so listen on the way down
  document.addEventListener("scroll", update, { capture: true, passive: true });
});
onBeforeUnmount(() => document.removeEventListener("scroll", update, { capture: true }));
watch(() => items.map((item) => item.id).join(), () => update(), { flush: "post" });
</script>

<template>
  <nav :aria-label="label ?? t('onThisPage')" class="kou-anchor">
    <button v-for="item in items" :key="item.id" type="button" :aria-current="item.id === current ? 'location' : undefined" :data-level="item.level ?? 1" @click="go(item.id)">{{ item.label }}</button>
  </nav>
</template>
