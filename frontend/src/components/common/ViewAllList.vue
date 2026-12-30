<script setup lang="ts" generic="T">
import { NButton, NEmpty, NSpin } from 'naive-ui';
import { useI18n } from 'vue-i18n';
import { type RouteLocationRaw, useRouter } from 'vue-router';

defineProps<{
  itemName: string;
  items: readonly T[];
  itemKey: (item: T) => string | number;
  itemsToRender: number;
  to: RouteLocationRaw;
  loading?: boolean;
}>();

defineSlots<{
  item(props: { item: T }): unknown;
}>();

const router = useRouter();
const { t } = useI18n();
</script>

<template>
  <section class="flex flex-col gap-2">
    <n-spin v-if="loading && items.length === 0" size="small" class="self-center py-4" />
    <n-empty v-else-if="items.length === 0" :description="t('scopes.common.nothing-here')" />
    <template v-for="item in items.slice(0, itemsToRender)" :key="itemKey(item)">
      <slot name="item" :item="item" />
    </template>
    <n-button @click="router.push(to)">
      {{ t('actions.view-all', { item: itemName.toLocaleLowerCase() }) }}
    </n-button>
  </section>
</template>
