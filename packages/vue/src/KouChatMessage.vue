<script setup lang="ts">
import { computed } from "vue";
import KouImage from "./KouImage.vue";
import { useKouLocale } from "./locale.js";
import type { KouChatFile, KouChatSource } from "./types.js";

const { t } = useKouLocale();
const { files = [], steps = [], sources = [] } = defineProps<{
  from: "user" | "assistant";
  files?: readonly KouChatFile[];
  /** What the assistant did before answering, folded away */
  steps?: readonly string[];
  /** Numbered from 1, in the order the text refers to them */
  sources?: readonly KouChatSource[];
  /** The open source */
  sourceIndex?: number;
  /** Small text below, such as the model or the time */
  note?: string;
  /** Listen to @source to make the sources clickable */
  onSource?: (index: number) => void;
}>();
defineSlots<{
  /** The text. For Markdown use KouMarkdown from @kou-ui/vue/markdown. */
  default?: () => unknown;
  /** The model's own reasoning, folded away */
  thoughts?: () => unknown;
  /** Small buttons below, such as KouCopyButton or asking again */
  actions?: () => unknown;
}>();
const pictures = computed(() => files.flatMap((file) => (file.image && !file.href ? [{ src: file.image, alt: file.name }] : [])));
const label = (source: KouChatSource) => (source.note ? `${source.name} · ${source.note}` : source.name);
</script>

<template>
  <article class="kou-chat-message" :data-from="from">
    <details v-if="$slots.thoughts" class="kou-chat-steps">
      <summary>{{ t("thoughts") }}</summary>
      <div class="kou-chat-thoughts"><slot name="thoughts" /></div>
    </details>
    <details v-if="steps.length" class="kou-chat-steps">
      <summary>{{ t("chatSteps", { count: steps.length }) }}</summary>
      <ul><li v-for="(step, idx) in steps" :key="idx">{{ step }}</li></ul>
    </details>
    <slot />
    <ol v-if="sources.length" :aria-label="t('sources')" class="kou-chat-sources">
      <li v-for="(source, idx) in sources" :key="idx">
        <button v-if="onSource" type="button" :aria-pressed="idx === sourceIndex" class="kou-hit" @click="onSource(idx)"><span class="kou-tabular">{{ idx + 1 }}</span> {{ label(source) }}</button>
        <template v-else><span class="kou-tabular">{{ idx + 1 }}</span> {{ label(source) }}</template>
      </li>
    </ol>
    <ul v-if="files.length" class="flex flex-wrap gap-2">
      <li v-for="(file, idx) in files" :key="idx" class="max-w-full">
        <KouImage v-if="file.image && !file.href" :src="file.image" :alt="file.name" :gallery="pictures" class="kou-chat-picture" />
        <component v-else :is="file.href ? 'a' : 'span'" :href="file.href" class="kou-chip inline-flex items-center gap-1.5 px-2 py-1 text-xs">
          <img v-if="file.image" :src="file.image" :alt="file.name" class="max-h-40 rounded" />
          <template v-else>{{ file.name }}<span v-if="file.note" style="color: var(--ink-3)">{{ file.note }}</span></template>
        </component>
      </li>
    </ul>
    <div v-if="note || $slots.actions" class="kou-chat-foot"><slot name="actions" /><span v-if="note">{{ note }}</span></div>
  </article>
</template>
