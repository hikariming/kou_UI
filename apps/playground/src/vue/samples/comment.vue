<script setup lang="ts">
import { ref } from "vue";
import { KouButton, KouComment, KouMention } from "@kou-ui/vue";

const people = [
  { value: "chen", label: "陈立", hint: "维修" },
  { value: "lin", label: "林可", hint: "质检" }
];
const replying = ref(false);
const text = ref("");
const sent = ref<string[]>([]);

function send() {
  sent.value.push(text.value.trim());
  text.value = "";
  replying.value = false;
}
</script>

<template>
  <div class="max-w-xl">
    <KouComment author="陈立" note="维修" time="14:32">
      1 号机器人的喷嘴已更换，请复检。
      <template #actions><KouButton size="sm" variant="ghost" @click="replying = true">回复</KouButton></template>
      <template #replies>
        <KouComment author="林可" note="质检" time="14:40">试焊 3 件，焊缝正常。</KouComment>
        <KouComment v-for="(reply, idx) in sent" :key="idx" author="周远" note="生产" time="14:52">{{ reply }}</KouComment>
      </template>
    </KouComment>
    <div v-if="replying" class="mt-5 space-y-3 pl-10">
      <KouMention v-model="text" aria-label="回复" :options="people" :rows="2" />
      <div class="flex gap-2">
        <KouButton size="sm" :disabled="!text.trim()" @click="send">发送</KouButton>
        <KouButton size="sm" variant="ghost" @click="replying = false">取消</KouButton>
      </div>
    </div>
  </div>
</template>
