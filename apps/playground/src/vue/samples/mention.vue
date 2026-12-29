<script setup lang="ts">
import { computed, ref } from "vue";
import { KouField, KouMention, findMentions } from "@kou-ui/vue";

const people = [
  { value: "chen", label: "陈立", hint: "维修" },
  { value: "lin", label: "林可", hint: "质检" },
  { value: "zhou", label: "周远", hint: "生产" }
];
const text = ref("");
const names = computed(() => people.filter((person) => findMentions(text.value, people).includes(person.value)).map((person) => person.label));
</script>

<template>
  <div class="max-w-md">
    <KouField label="交接说明" :hint="names.length > 0 ? `会通知：${names.join('、')}` : '输入 @ 选择同事'">
      <KouMention v-model="text" :options="people" />
    </KouField>
  </div>
</template>
