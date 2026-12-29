<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { KouButton, KouChat, KouChatAction, KouChatMessage, KouComposer, KouCopyButton, KouSuggestions, type KouDraft } from "@kou-ui/vue";
import { KouMarkdown } from "@kou-ui/vue/markdown";

const answer = [
  "还剩 **312 件**，够用 7 天，建议现在补货 [1]。",
  "",
  "| 物料 | 库存 | 每天用量 |",
  "| --- | ---: | ---: |",
  "| 铸件毛坯 | 312 | 40 |",
  "| 焊丝 | 86 | 5 |"
].join("\n");
const choice = ref<Record<string, string>>({ model: "standard", effort: "medium" });
const pickers = computed(() => [
  {
    id: "model",
    label: "模型",
    value: choice.value.model,
    options: [
      { value: "standard", label: "标准模型", note: "适合大多数问题" },
      { value: "fast", label: "快速模型", note: "回答更快，适合简单查询" }
    ]
  },
  {
    id: "effort",
    label: "思考强度",
    value: choice.value.effort,
    options: [
      { value: "low", label: "少思考" },
      { value: "medium", label: "适中" },
      { value: "high", label: "多思考", note: "更慢，适合分析原因" }
    ]
  }
]);
const text = ref("");
const asked = ref<KouDraft[]>([]);
const busy = ref(false);
const source = ref<number>();
const result = ref("");
let timer: ReturnType<typeof setTimeout> | undefined;

function send(draft: KouDraft) {
  if (busy.value) return;
  asked.value.push(draft);
  busy.value = true;
  timer = setTimeout(() => (busy.value = false), 1500);
}
function stop() {
  clearTimeout(timer);
  busy.value = false;
}
function openSource(index: number) {
  source.value = source.value === index ? undefined : index;
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="flex h-[640px] flex-col gap-3">
    <div class="min-h-0 flex-1">
      <KouChat :busy="busy" status="正在查库存">
        <KouChatMessage from="user">铸件毛坯还够用几天？</KouChatMessage>
        <KouChatMessage
          from="assistant"
          :steps="['查询库存', '查询近 30 天用量']"
          :sources="[{ name: '库存台账', note: 'M-1003' }, { name: '领料记录' }]"
          :source-index="source"
          @source="openSource"
        >
          <template #thoughts>先查现有库存，再用近 30 天的平均用量估算。</template>
          <KouMarkdown :text="answer" @source="openSource" />
          <KouChatAction title="新建采购申请" :result="result" @confirm="result = '已新建采购申请'" @cancel="result = '已取消'">铸件毛坯，400 件</KouChatAction>
          <template #actions><KouCopyButton :text="answer" /></template>
        </KouChatMessage>
        <template v-for="(draft, idx) in asked" :key="idx">
          <KouChatMessage from="user" :files="draft.files.map((file) => ({ name: file.name }))">{{ draft.text }}</KouChatMessage>
          <KouChatMessage v-if="!busy || idx < asked.length - 1" from="assistant">这是示例回答。</KouChatMessage>
        </template>
      </KouChat>
    </div>
    <KouSuggestions :items="['哪些物料快用完了？', '今天有哪些设备停机？']" @pick="send({ text: $event, files: [] })" />
    <KouComposer v-model:text="text" :busy="busy" :pickers="pickers" @pick="(id, value) => (choice[id] = value)" @send="send" @stop="stop">
      <template #header>正在看：1 号机器人停机</template>
      <KouButton size="sm" variant="ghost" @click="text = '分析停机原因，并给出处理步骤。'">插入模板</KouButton>
      <template #footer>回答可能有误，重要数据请核对出处。</template>
    </KouComposer>
  </div>
</template>
