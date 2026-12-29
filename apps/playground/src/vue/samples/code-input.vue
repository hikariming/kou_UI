<script setup lang="ts">
import { computed, ref } from "vue";
import { KouCodeInput, KouField } from "@kou-ui/vue";

const code = ref("");
const wrong = computed(() => code.value.length === 6 && code.value !== "246810");
</script>

<template>
  <KouField label="短信验证码" hint="示例验证码是 246810" :error="wrong ? '验证码不对，请重新输入' : undefined">
    <KouCodeInput v-model="code" :aria-invalid="wrong" />
  </KouField>
</template>
