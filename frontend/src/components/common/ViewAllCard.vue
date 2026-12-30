<script setup lang="ts" generic="T">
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
      <span
        v-if="itemsTotal !== undefined"
        class="inline-flex items-center justify-center rounded-full bg-accent/12 px-2 py-0.5 text-xs font-medium tabular-nums text-accent-active"
      >
        {{ itemsTotal }}
      </span>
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
