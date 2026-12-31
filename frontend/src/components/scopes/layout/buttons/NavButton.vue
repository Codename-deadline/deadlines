<script setup lang="ts">
import CustomBadge from '../CustomBadge.vue';
import type { EntityPageTab } from '../ScopePageLayout.vue';

defineProps<{
  tab: EntityPageTab;
}>();
</script>

<template>
  <RouterLink
    :to="tab.to"
    :aria-label="tab.label"
    :title="tab.label"
    v-slot="{ isExactActive }"
    class="
    flex shrink-0 rounded-t-lg transition-colors duration-200 hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent
    landscape-mobile:rounded-t-none landscape-mobile:rounded-l-lg
    "
  >
    <div
      class="flex items-center gap-1.5 border-b-2 p-3 leading-none landscape-mobile:justify-center landscape-mobile:border-b-0 landscape-mobile:border-r-2"
      :class="isExactActive ? 'border-accent text-accent-active font-medium' : 'border-transparent text-muted'"
    >
      <component :is="tab.icon" :size="16" />
      <span class="hidden sm:block landscape-mobile:hidden">{{ tab.label }}</span>
      <span v-if="tab.count != null" class="hidden sm:inline-flex landscape-mobile:hidden">
        <CustomBadge :value="tab.count" />
      </span>
    </div>
  </RouterLink>
</template>
