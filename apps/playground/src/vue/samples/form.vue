<script setup lang="ts">
import { computed, h, ref } from "vue";
import { KouButton, KouCheckbox, KouField, KouInput, KouProgressRing, KouSelect, KouSwitch, KouTextarea } from "@kou-ui/vue";

const name = ref("");
const warehouse = ref("");
const note = ref("");
const notify = ref(true);
const urgent = ref(false);
const submitted = ref(false);

const nameError = computed(() => (submitted.value && !name.value.trim() ? "请填写物料名称" : undefined));
const warehouseError = computed(() => (submitted.value && !warehouse.value ? "请选择仓库" : undefined));
const part = ref("M-1010");
const parts = [
  { value: "M-1003", label: "铸件毛坯", hint: "M-1003" },
  { value: "M-1010", label: "焊丝", hint: "M-1010" },
  { value: "M-1024", label: "焊枪喷嘴", hint: "M-1024" },
  { value: "M-2001", label: "密封圈", hint: "M-2001" }
];
const warehouses = [
  { value: "east", label: "东区仓库" },
  { value: "west", label: "西区仓库" }
];
const counted = ref("east");
const progress = [68, 25];
const countedWarehouses = warehouses.map((item, idx) => ({
  ...item,
  icon: h(KouProgressRing, { value: progress[idx], size: 16, strokeWidth: 2.5 }),
  hint: `${progress[idx]}%`
}));
</script>

<template>
  <form class="max-w-xl space-y-5" @submit.prevent="submitted = true">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <KouField label="物料名称" required :error="nameError">
        <KouInput v-model="name" :aria-invalid="Boolean(nameError)" />
      </KouField>
      <KouField label="仓库" required :error="warehouseError">
        <KouSelect v-model="warehouse" placeholder="选择仓库" :options="warehouses" :aria-invalid="Boolean(warehouseError)" />
      </KouField>
    </div>
    <KouField label="物料"><KouSelect v-model="part" :options="parts" searchable /></KouField>
    <KouField label="仓库"><KouSelect v-model="counted" :options="countedWarehouses" /></KouField>
    <KouField label="备注" hint="选填"><KouTextarea v-model="note" /></KouField>
    <div class="flex items-center justify-between gap-4 text-[13px]">
      <KouCheckbox v-model="notify" label="到货后通知我" />
      <span class="flex items-center gap-2">加急 <KouSwitch v-model="urgent" label="加急" /></span>
    </div>
    <KouButton variant="primary" type="submit">提交</KouButton>
  </form>
</template>
