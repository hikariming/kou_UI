<script setup lang="ts">
const { variant = "section", padded = true } = defineProps<{
  title?: string;
  /** "section" sits directly on the page under a single rule; "boxed" has its own frame */
  variant?: "section" | "boxed";
  /** Set to false when the content should touch the edges of a boxed card */
  padded?: boolean;
}>();
defineSlots<{
  default?: () => unknown;
  title?: () => unknown;
  /** Shown at the right end of the title bar */
  extra?: () => unknown;
  footer?: () => unknown;
}>();
</script>

<template>
  <section class="min-w-0 flex flex-col" :class="variant === 'boxed' ? 'kou-card' : 'kou-section'">
    <header
      v-if="title || $slots.title || $slots.extra"
      class="flex flex-wrap items-center justify-between gap-3"
      :class="variant === 'boxed' ? 'px-5 py-3 min-h-[52px]' : 'py-3 min-h-[54px]'"
      :style="variant === 'boxed' ? { borderBottom: '1px solid var(--rule)' } : undefined"
    >
      <h2 class="text-[13px] font-semibold"><slot name="title">{{ title }}</slot></h2>
      <slot name="extra" />
    </header>
    <div class="flex-1 min-w-0" :class="variant === 'boxed' ? (padded ? 'p-5' : '') : title || $slots.title || $slots.extra ? '' : 'pt-4'">
      <slot />
    </div>
    <footer
      v-if="$slots.footer"
      class="text-xs"
      :class="variant === 'boxed' ? 'px-5 py-3' : 'pt-3'"
      :style="variant === 'boxed' ? { borderTop: '1px solid var(--rule)' } : undefined"
    >
      <slot name="footer" />
    </footer>
  </section>
</template>
