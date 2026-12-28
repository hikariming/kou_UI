<script setup lang="ts">
import { computed, ref } from "vue";
import { todayIso } from "./dates.js";
import KouButton from "./KouButton.vue";
import KouCalendar from "./KouCalendar.vue";
import PickerShell from "./PickerShell.vue";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { placeholder, min, max } = defineProps<{ placeholder?: string; min?: string; max?: string }>();
/** YYYY-MM-DD, or an empty string */
const model = defineModel<string>({ required: true });
const open = ref(false);
const today = todayIso();
const todayBlocked = computed(() => Boolean((min && today < min) || (max && today > max)));

function pick(next: string) {
  model.value = next;
  open.value = false;
}
</script>

<template>
  <PickerShell v-model:open="open" :text="model || (placeholder ?? t('pickDate'))" :filled="model !== ''">
    <KouCalendar :model-value="model" :min="min" :max="max" autofocus @pick="pick" />
    <template #footer>
      <KouButton size="sm" variant="ghost" :disabled="todayBlocked" @click="pick(today)">{{ t("today") }}</KouButton>
      <KouButton size="sm" variant="ghost" :disabled="model === ''" @click="pick('')">{{ t("clear") }}</KouButton>
    </template>
  </PickerShell>
</template>
