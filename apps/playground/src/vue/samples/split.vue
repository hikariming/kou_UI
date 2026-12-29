<script setup lang="ts">
import { ref } from "vue";
import { KouDescriptions, KouList, KouSplit } from "@kou-ui/vue";

const orders = [
  { id: "WO-1042", title: "支架焊接", note: "WO-1042", meta: "14:32" },
  { id: "WO-1043", title: "底座加工", note: "WO-1043", meta: "13:05" },
  { id: "WO-1044", title: "外壳喷涂", note: "WO-1044", meta: "11:47" }
];
const picked = ref(orders[0]);
</script>

<template>
  <div class="h-64">
    <KouSplit :default-size="42" :min="30" :max="70">
      <template #first>
        <div class="pr-4"><KouList label="工单" :items="orders" :selected-id="picked.id" @select="picked = $event" /></div>
      </template>
      <template #second>
        <div class="pl-6">
          <h3 class="pb-3 text-[13px] font-semibold">{{ picked.title }}</h3>
          <KouDescriptions :columns="1" :items="[{ label: '工单号', value: picked.id }, { label: '更新时间', value: picked.meta }]" />
        </div>
      </template>
    </KouSplit>
  </div>
</template>
