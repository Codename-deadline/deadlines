<script setup lang="ts" generic="T">
import { NBadge } from 'naive-ui';
import type { RouteLocationRaw } from 'vue-router';
import CardWithHeader from './CardWithHeader.vue';
import ViewAllList from './ViewAllList.vue';

withDefaults(
  defineProps<{
    itemName: string;
    items: readonly T[];
    itemKey: (item: T) => string | number;
    to: RouteLocationRaw;
    itemsToRender?: number;
    itemsTotal?: number;
    loading?: boolean;
  }>(),
  {
    itemsToRender: 5
  }
);

defineSlots<{
  item(props: { item: T }): unknown;
}>();
</script>

<template>
  <card-with-header :title="itemName">
    <template #header-right>
      <n-badge v-if="itemsTotal !== undefined" :value="itemsTotal" :show-zero="true" />
    </template>
    <view-all-list
      :item-name="itemName"
      :items="items"
      :item-key="itemKey"
      :items-to-render="itemsToRender"
      :to="to"
      :loading="loading"
    >
      <template #item="{ item }">
        <slot name="item" :item="item" />
      </template>
    </view-all-list>
  </card-with-header>
</template>
