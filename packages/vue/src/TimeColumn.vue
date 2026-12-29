<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef, watch } from "vue";

const { options, value, autofocus } = defineProps<{ label: string; options: readonly string[]; value?: string; autofocus?: boolean }>();
const emit = defineEmits<{ move: [next: string]; pick: [next: string] }>();
const list = useTemplateRef("list");
const current = () => (value === undefined ? -1 : options.indexOf(value));

function center() {
  const item = list.value?.children[current()];
  if (list.value && item instanceof HTMLElement) list.value.scrollTop = item.offsetTop - (list.value.clientHeight - item.offsetHeight) / 2;
}
onMounted(async () => {
  // Wait until the popup around it is on screen
  await nextTick();
  if (autofocus) list.value?.focus({ preventScroll: true });
  center();
});
watch(() => value, center, { flush: "post" });

function onKeydown(e: KeyboardEvent) {
  const near = e.key === "ArrowLeft" ? "previousElementSibling" : e.key === "ArrowRight" ? "nextElementSibling" : null;
  if (near) list.value?.parentElement?.[near]?.querySelector("ul")?.focus();
  else if (e.key === "ArrowDown") emit("move", options[(current() + 1) % options.length]);
  else if (e.key === "ArrowUp") emit("move", options[(Math.max(current(), 0) - 1 + options.length) % options.length]);
  else if (e.key === "Home") emit("move", options[0]);
  else if (e.key === "End") emit("move", options[options.length - 1]);
  else if ((e.key === "Enter" || e.key === " ") && value !== undefined) emit("pick", value);
  else return;
  e.preventDefault();
}
</script>

<template>
  <div class="kou-time-column">
    <div class="kou-time-label">{{ label }}</div>
    <ul ref="list" role="listbox" :aria-label="label" tabindex="0" @keydown="onKeydown">
      <li v-for="option in options" :key="option" role="option" :aria-selected="option === value" class="kou-time-option" @click="emit('pick', option)">{{ option }}</li>
    </ul>
  </div>
</template>
