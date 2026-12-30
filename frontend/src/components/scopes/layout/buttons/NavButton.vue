<script setup lang="ts">
import type { EntityPageTab } from '../ScopePageLayout.vue';

defineProps<{
  tab: EntityPageTab
}>();
const emit = defineEmits<{
  click: []
}>();
</script>

<template>
<RouterLink :to="tab.to" v-slot="{ isExactActive }" class="hover:bg-yellow-100 ease-out duration-200">
  <!-- TODO: Color -->
  <div
    class="flex items-center gap-1.5 p-3 leading-none border-b-2 border-b-amber-300"
    :class="{ 'text-muted border-b-0!': !isExactActive }"
  >
    <component :is="tab.icon" :size="16" />
    {{ tab.label }}
  </div>
</RouterLink>

</template>
