<script setup lang="ts">
import { ref } from "vue";
import { KouChip, KouDataTable, type KouTableColumn } from "@kou-ui/vue";

interface Stock {
  code: string;
  name: string;
  count: number;
}
const rows: Stock[] = [
  { code: "M-1001", name: "圆钢 Φ80", count: 86 },
  { code: "M-1002", name: "圆钢 Φ60", count: 214 },
  { code: "M-1003", name: "铸件毛坯", count: 312 },
  { code: "M-1004", name: "硅钢片", count: 62 },
  { code: "M-1005", name: "漆包线", count: 480 }
];
const columns: KouTableColumn<Stock>[] = [
  { key: "code", header: "编码", mono: true, sortValue: (row) => row.code },
  { key: "name", header: "名称" },
  { key: "count", header: "库存", align: "right", sortValue: (row) => row.count }
];
const checked = ref<readonly string[]>([]);
</script>

<template>
  <div class="space-y-3 text-[13px]">
    <div style="color: var(--ink-2)">已选 {{ checked.length }} 行</div>
    <KouDataTable v-model:checked-keys="checked" :columns="columns" :rows="rows" :get-row-key="(row) => row.code" :page-size="3">
      <!-- 插槽名是 cell- 加列的 key -->
      <template #cell-count="{ row }">
        <KouChip mono :alert-dot="row.count < 100">{{ row.count }}</KouChip>
      </template>
    </KouDataTable>
  </div>
</template>
