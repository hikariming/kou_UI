<script setup lang="ts">
import { onBeforeUnmount, ref, useTemplateRef, watch } from "vue";
import { KouContent } from "./content.js";
import KouPopup from "./KouPopup.vue";
import type { KouDropdownItem } from "./types.js";

defineOptions({ inheritAttrs: false });
const { align = "right", width = 168 } = defineProps<{
  /** Name for screen readers */
  label: string;
  items?: readonly KouDropdownItem[];
  align?: "left" | "right";
  width?: number;
}>();
const emit = defineEmits<{ select: [id: string] }>();
defineSlots<{
  /** Content of the trigger button. Classes on the component go to this button. */
  trigger: () => unknown;
  /** Free content instead of a list; call close() when done */
  default?: (props: { close: () => void }) => unknown;
}>();

const open = ref(false);
const trigger = useTemplateRef("trigger");

function onKey(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  open.value = false;
  trigger.value?.focus();
}
function pick(item: KouDropdownItem) {
  open.value = false;
  item.onSelect?.();
  emit("select", item.id);
}
watch(open, (on) => {
  if (on) document.addEventListener("keydown", onKey);
  else document.removeEventListener("keydown", onKey);
});
onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
</script>

<template>
  <button ref="trigger" type="button" v-bind="$attrs" :aria-label="label" :aria-expanded="open" class="inline-flex items-center justify-center cursor-pointer" @click="open = !open">
    <slot name="trigger" />
  </button>
  <KouPopup v-if="open" :anchor="trigger" :align="align" @close="open = false">
    <div class="p-1 text-[13px]" :style="{ width: `${width}px`, maxWidth: 'calc(100vw - 24px)' }">
      <slot :close="() => (open = false)">
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          class="kou-btn-ghost kou-touch w-full px-3 py-1.5 flex items-center gap-2.5 text-left cursor-pointer"
          :style="{ color: item.danger ? 'var(--mark-alert)' : 'var(--ink-1)' }"
          @click="pick(item)"
        >
          <KouContent :value="item.icon" :size="14" />
          {{ item.label }}
        </button>
      </slot>
    </div>
  </KouPopup>
</template>
