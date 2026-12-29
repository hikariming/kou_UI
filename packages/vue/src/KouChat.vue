<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { busy = false } = defineProps<{
  /** Shows that an answer is on its way */
  busy?: boolean;
  /** What is happening right now, instead of "Thinking" */
  status?: string;
  /** Name for screen readers */
  label?: string;
}>();
/** KouChatMessage elements. The parent sets the height. */
defineSlots<{ default?: () => unknown }>();
const view = useTemplateRef("view");
const content = useTemplateRef("content");
const away = ref(false);
let follow = true;
let watcher: ResizeObserver | undefined;

function toEnd() {
  if (view.value) view.value.scrollTop = view.value.scrollHeight;
}
function onScroll() {
  if (!view.value) return;
  const { scrollHeight, scrollTop, clientHeight } = view.value;
  follow = scrollHeight - scrollTop - clientHeight < 40;
  away.value = !follow;
}
function toLatest() {
  follow = true;
  away.value = false;
  toEnd();
}
onMounted(() => {
  if (!content.value) return;
  watcher = new ResizeObserver(() => {
    if (follow) toEnd();
  });
  watcher.observe(content.value);
});
onBeforeUnmount(() => watcher?.disconnect());
// A new question always brings the reader back to the end
watch(
  () => busy,
  (now) => {
    if (!now) return;
    follow = true;
    toEnd();
  },
  { flush: "post" }
);
</script>

<template>
  <div class="kou-chat-frame">
    <div ref="view" role="log" :aria-label="label ?? t('chat')" :aria-busy="busy" tabindex="0" class="kou-chat" @scroll="onScroll">
      <div ref="content" class="space-y-6 pb-4">
        <slot />
        <p v-if="busy" role="status" class="kou-chat-status"><span aria-hidden="true" class="kou-chat-spinner" />{{ status || t("thinking") }}</p>
      </div>
    </div>
    <button v-if="away" type="button" :aria-label="t('toLatest')" :title="t('toLatest')" class="kou-btn-secondary kou-touch kou-chat-latest" @click="toLatest">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3v10M3.8 8.8L8 13l4.2-4.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </button>
  </div>
</template>
