<script setup lang="ts">
import KouAvatar from "./KouAvatar.vue";

defineProps<{
  author: string;
  /** Address of a picture. The first character of the name is shown without one. */
  avatar?: string;
  time?: string;
  /** Beside the name, such as a role */
  note?: string;
}>();
defineSlots<{
  default?: () => unknown;
  /** Small buttons below, such as a reply */
  actions?: () => unknown;
  /** More KouComment, shown one step to the right */
  replies?: () => unknown;
}>();
</script>

<template>
  <article :aria-label="author" class="kou-comment">
    <KouAvatar :name="author" :src="avatar" :size="28" />
    <div class="min-w-0 flex-1">
      <header>
        <b>{{ author }}</b>
        <span v-if="note">{{ note }}</span>
        <time v-if="time" class="kou-tabular">{{ time }}</time>
      </header>
      <div class="kou-comment-text"><slot /></div>
      <div v-if="$slots.actions" class="kou-comment-actions"><slot name="actions" /></div>
      <div v-if="$slots.replies" class="kou-comment-replies"><slot name="replies" /></div>
    </div>
  </article>
</template>
