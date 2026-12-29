<script setup lang="ts">
import { KouDescriptions, KouWatermark } from "@kou-ui/vue";
</script>

<template>
  <KouWatermark :text="['陈立', '2026-12-28']">
    <div class="py-6">
      <KouDescriptions :items="[{ label: '今日产量', value: '412' }, { label: '停机', value: '34 min' }, { label: '节拍', value: '58 s' }, { label: '负责人', value: '陈立' }]" />
    </div>
  </KouWatermark>
</template>
