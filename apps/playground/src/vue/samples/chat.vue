<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { KouChat, KouChatAction, KouChatMessage, KouComposer, KouSuggestions, type KouDraft } from "@kou-ui/vue";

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
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="flex h-[520px] flex-col gap-3">
    <div class="min-h-0 flex-1">
      <KouChat :busy="busy" status="正在查库存">
        <KouChatMessage from="user">铸件毛坯还够用几天？</KouChatMessage>
        <KouChatMessage
          from="assistant"
          :steps="['查询库存', '查询近 30 天用量']"
          :sources="[{ name: '库存台账', note: 'M-1003' }, { name: '领料记录' }]"
          :source-index="source"
          @source="source = $event === source ? undefined : $event"
        >
          <p>还剩 312 件，每天约用 40 件，够用 7 天。建议现在补货。</p>
          <KouChatAction title="新建采购申请" :result="result" @confirm="result = '已新建采购申请'" @cancel="result = '已取消'">铸件毛坯，400 件</KouChatAction>
        </KouChatMessage>
        <template v-for="(draft, idx) in asked" :key="idx">
          <KouChatMessage from="user" :files="draft.files.map((file) => ({ name: file.name }))">{{ draft.text }}</KouChatMessage>
          <KouChatMessage v-if="!busy || idx < asked.length - 1" from="assistant">这是示例回答。</KouChatMessage>
        </template>
      </KouChat>
    </div>
    <KouSuggestions :items="['哪些物料快用完了？', '今天有哪些设备停机？']" @pick="send({ text: $event, files: [] })" />
    <KouComposer :busy="busy" @send="send" @stop="stop" />
  </div>
</template>
