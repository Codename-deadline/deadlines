<script setup lang="ts">
import type { EntityPageTab } from '../ScopePageLayout.vue';

defineProps<{
  tab: EntityPageTab;
}>();
</script>

<template>
  <RouterLink
    :to="tab.to"
    v-slot="{ isExactActive }"
    class="rounded-t-lg transition-colors duration-200 hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent"
  >
    <div
      class="flex items-center gap-1.5 border-b-2 p-3 leading-none"
      :class="isExactActive ? 'border-accent text-accent-active font-medium' : 'border-transparent text-muted'"
    >
      <component :is="tab.icon" :size="16" />
      {{ tab.label }}
    </div>
  </RouterLink>
</template>
