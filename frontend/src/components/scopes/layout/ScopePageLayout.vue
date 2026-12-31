<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core';
import { type Component, useTemplateRef } from 'vue';
import type { RouteLocationAsRelative } from 'vue-router';
import CenteredPageLayout from '@/components/CenteredPageLayout.vue';
import NavButton from './buttons/NavButton.vue';

export type EntityPageTab = {
  label: string;
  icon: Component;
  to: RouteLocationAsRelative;
  count?: number;
}

defineProps<{
  tabs: readonly EntityPageTab[]
}>();

const tabList = useTemplateRef<HTMLElement>('tabList');
useResizeObserver(tabList, () => {
  const list = tabList.value;
  const active = list?.querySelector('[aria-current="page"]');
  if (!list || !active) return;

  const bounds = list.getBoundingClientRect();
  const tab = active.getBoundingClientRect();
  list.scrollBy({
    left: Math.min(0, tab.left - bounds.left) || Math.max(0, tab.right - bounds.right),
    top: Math.min(0, tab.top - bounds.top) || Math.max(0, tab.bottom - bounds.bottom),
  });
});
</script>

<template>
  <centered-page-layout>
    <template #header>
      <nav ref="tabList" class="flex min-w-0 overflow-x-auto whitespace-nowrap landscape-mobile:flex-col landscape-mobile:min-h-0 landscape-mobile:overflow-x-hidden landscape-mobile:overflow-y-auto landscape-mobile:border-l landscape-mobile:border-border-default">
        <nav-button
          v-for="tab in tabs"
          :key="tab.label"
          :tab="tab"
        />
      </nav>
    </template>
    <!-- Do not allow bottom buttons to abstract the main section data -->
    <div class="mb-18 sm:mb-0">
      <slot/>
    </div>
  </centered-page-layout>
</template>
