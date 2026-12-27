<script setup lang="ts">
import { ref } from "vue";
import { KouAlert, KouCollapse, KouProgress, KouResult, KouTimeline } from "@kou-ui/vue";

const shown = ref(true);
</script>

<template>
  <div class="space-y-5">
    <KouAlert v-if="shown" title="有新版本可用" @close="shown = false" />
    <KouAlert tone="error" title="保存失败">请检查网络后重试。</KouAlert>
    <KouProgress label="进度" :value="64" />
    <KouTimeline
      :items="[
        { title: '申请通过', time: '16:02' },
        { title: '提交申请', time: '10:24' }
      ]"
    />
    <KouCollapse :items="[{ id: 'a', title: '多久能处理完？', content: '通常一个工作日。' }]" />
    <KouResult status="success" title="提交成功" text="通常一个工作日内处理完。" />
  </div>
</template>
