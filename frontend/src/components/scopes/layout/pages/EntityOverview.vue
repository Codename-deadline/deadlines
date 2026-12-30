<script setup lang="ts" generic="T extends {id: number, description: string | null}">
import type { Component } from 'vue';
import EntityDescriptionCard from '../cards/EntityDescriptionCard.vue';

defineProps<{
  entity?: T
  entityCard: Component
}>();
</script>

<template>
  <div v-if="entity !== undefined" class="flex flex-col gap-6">
    <component :is="entityCard" :entity="entity" />
    <EntityDescriptionCard :description="entity.description"/>
    <div class="flex flex-col gap-6 lg:flex-row">
      <slot />
    </div>
  </div>
</template>
