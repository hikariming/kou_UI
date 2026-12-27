<script setup lang="ts">
import { KouForensicsSplit, type KouForensicsItem } from "@kou-ui/vue";

const items: KouForensicsItem[] = [
  {
    id: "KOU-101",
    score: 12,
    title: "锁服务吞掉了数据库异常",
    scaleMeta: "3 处",
    owner: "张研",
    date: "2026-12-03",
    inspectorTitle: "异常被当成没抢到锁",
    fileLocation: "lock/LockService.java:254",
    advice: "只捕获主键冲突，其他异常向上抛",
    lines: [
      { lineNumber: 253, content: "} catch (Exception e) {" },
      { lineNumber: 254, content: "  return false;", highlighted: true },
      { lineNumber: 255, content: "}" }
    ]
  },
  {
    id: "KOU-102",
    score: 58,
    title: "列表页一次加载全部数据",
    scaleMeta: "1 处",
    owner: "王倩",
    date: "2026-12-11",
    inspectorTitle: "缺少分页",
    fileLocation: "views/orders.vue:41",
    advice: "改为按页请求",
    lines: [{ lineNumber: 41, content: "const orders = await api.all();", highlighted: true }]
  }
];
</script>

<template>
  <KouForensicsSplit queue-title="点一行查看代码" :items="items" />
</template>
