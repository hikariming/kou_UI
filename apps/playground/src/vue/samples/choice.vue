<script setup lang="ts">
import { ref } from "vue";
import { KouRadioGroup, KouRate, KouSlider, KouUpload } from "@kou-ui/vue";

const scope = ref<"all" | "team">("all");
const weight = ref(40);
const rate = ref(3);
const files = ref<string[]>([]);
</script>

<template>
  <div class="max-w-xl space-y-6 text-[13px]">
    <KouRadioGroup
      v-model="scope"
      label="谁能看到"
      :options="[
        { value: 'all', label: '所有人' },
        { value: 'team', label: '团队成员' }
      ]"
    />
    <KouSlider v-model="weight" label="权重" />
    <KouRate v-model="rate" label="优先级" />
    <KouUpload hint="只显示文件名，不会上传" @files="files = $event.map((file) => file.name)" />
    {{ files.join("、") }}
  </div>
</template>
