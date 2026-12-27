import { onMounted, watch, type Ref } from "vue";

/** Keeps a native modal dialog in step with a flag. The browser traps focus and gives it back on close. */
export function useDialog(dialog: Readonly<Ref<HTMLDialogElement | null>>, open: Readonly<Ref<boolean>>) {
  const sync = () => {
    const el = dialog.value;
    if (!el) return;
    if (open.value && !el.open) el.showModal();
    if (!open.value && el.open) el.close();
  };
  onMounted(sync);
  watch(open, sync, { flush: "post" });
}
