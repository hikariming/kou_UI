<script setup lang="ts">
import { KouSteps } from "@kou-ui/vue";

const items = [{ title: "提交订单", note: "12-20" }, { title: "审核", note: "12-21" }, { title: "生产" }, { title: "发货" }];
</script>

<template>
  <KouSteps class="max-w-xs" :items="items" :current="2" />
</template>
