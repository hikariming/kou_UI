<script setup lang="ts">
import { ref } from "vue";
import { KouPagination } from "@kou-ui/vue";

const page = ref(1);
</script>

<template>
  <KouPagination v-model:page="page" :page-size="10" :total="142" />
</template>
