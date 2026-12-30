<script setup lang="ts">
import type { Component } from 'vue';
import type { RouteLocationAsRelative } from 'vue-router';
import CenteredPageLayout from '@/components/CenteredPageLayout.vue';
import NavButton from './buttons/NavButton.vue';

export type EntityPageTab = {
  label: string;
  icon: Component;
  to: RouteLocationAsRelative;
  count?: number;
}

const props = defineProps<{
  tabs: readonly EntityPageTab[]
}>();
</script>

<template>
  <centered-page-layout>
    <template #header>
      <nav class="flex flex-wrap">
        <nav-button
          v-for="tab in tabs"
          :key="tab.label"
          :tab="tab"
        />
      </nav>
    </template>
    <slot/>
  </centered-page-layout>
</template>
