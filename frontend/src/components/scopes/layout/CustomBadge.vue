<script setup lang="ts">
withDefaults(
  defineProps<{
    value: number | undefined | null
    showZero?: boolean
  }>(),
  {
    showZero: false
  }
)

</script>

<template>
  <span
    v-if="value != null && (showZero || value !== 0)"
    class="inline-flex items-center justify-center rounded-full bg-accent/12 px-2 py-0.5 text-xs font-medium tabular-nums text-accent-active"
  >
    {{ value }}
  </span>
</template>
