<script setup lang="ts">
import { defineComponent, h } from "vue";
import { KouButton, KouToastProvider, useKouToast } from "@kou-ui/vue";

// KouToastProvider 放在应用最外层，里面的组件都可以调用 useKouToast
const Actions = defineComponent(() => {
  const toast = useKouToast();
  const save = () => toast({ title: "已保存", tone: "success" });
  const archive = () => toast({ title: "已归档 3 张工单", action: { label: "撤销", onClick: () => toast("已撤销") } });
  const fail = () => toast({ title: "没有保存", text: "网络断开了，请重试。", tone: "error" });
  return () =>
    h("div", { class: "flex flex-wrap gap-2" }, [
      h(KouButton, { onClick: save }, () => "保存"),
      h(KouButton, { onClick: archive }, () => "归档"),
      h(KouButton, { onClick: fail }, () => "模拟失败")
    ]);
});
</script>

<template>
  <KouToastProvider><Actions /></KouToastProvider>
</template>
