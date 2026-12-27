<script setup lang="ts">
import { computed } from "vue";
import type { KouColorSwatch } from "@kou-ui/tokens";

const { swatches } = defineProps<{ title: string; tokenName: string; swatches: readonly KouColorSwatch[] }>();
const model = defineModel<string>({ required: true });
const same = (hex: string) => hex.toLowerCase() === model.value.toLowerCase();
const name = computed(() => swatches.find((item) => same(item.hex))?.name ?? "自定义");
</script>

<template>
  <div class="space-y-3 text-xs">
    <div class="space-y-0.5">
      <div class="font-semibold">{{ title }} <code class="font-mono font-normal opacity-65">{{ tokenName }}</code></div>
      <div style="color: var(--ink-2)">{{ name }} · {{ model.toLowerCase() }}</div>
    </div>
    <div class="flex flex-wrap gap-2">
      <button
        v-for="item in swatches"
        :key="item.hex"
        type="button"
        :title="`${item.name} (${item.hex})`"
        :aria-label="item.name"
        :aria-pressed="same(item.hex)"
        class="w-6 h-6 cursor-pointer"
        :style="{
          backgroundColor: item.hex,
          borderRadius: 'var(--chip-radius)',
          border: '1px solid rgba(128,128,128,0.28)',
          boxShadow: same(item.hex) ? '0 0 0 2px var(--vp-bg), 0 0 0 3.5px var(--ink-1)' : 'none'
        }"
        @click="model = item.hex"
      />
    </div>
    <label class="inline-flex items-center gap-2 cursor-pointer" style="color: var(--ink-2)">
      <input v-model="model" type="color" class="w-7 h-6 cursor-pointer border-0 bg-transparent p-0" />
      自选颜色
    </label>
  </div>
</template>
