<script setup lang="ts">
import { computed, ref, watch } from "vue";
import KouButton from "./KouButton.vue";
import KouCalendar from "./KouCalendar.vue";
import PickerShell from "./PickerShell.vue";
import type { KouDateRange } from "./types.js";

const { placeholder = "选择日期范围" } = defineProps<{ placeholder?: string; min?: string; max?: string }>();
/** Changes once both days are chosen */
const model = defineModel<KouDateRange>({ required: true });
const open = ref(false);
const first = ref<string | null>(null);
const filled = computed(() => model.value.start !== "" && model.value.end !== "");
watch(open, () => {
  first.value = null;
});

function pick(iso: string) {
  const start = first.value;
  if (start === null) {
    first.value = iso;
    return;
  }
  model.value = start <= iso ? { start, end: iso } : { start: iso, end: start };
  open.value = false;
}
function clear() {
  model.value = { start: "", end: "" };
  open.value = false;
}
</script>

<template>
  <PickerShell v-model:open="open" :text="filled ? `${model.start} 至 ${model.end}` : placeholder" :filled="filled">
    <KouCalendar :model-value="first ?? model.start" :end="first ? '' : model.end" :min="min" :max="max" autofocus @pick="pick" />
    <template #footer>
      <span class="pl-2 text-xs" style="color: var(--ink-2)">{{ first ? "再选结束日期" : "先选开始日期" }}</span>
      <KouButton size="sm" variant="ghost" :disabled="!filled && first === null" @click="clear">清除</KouButton>
    </template>
  </PickerShell>
</template>
