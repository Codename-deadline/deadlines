<script setup lang="ts">
import type { Component } from 'vue';


defineProps<{
  value: number | string
  title: string;
  icon?: Component;
}>();
</script>

<template>
  <span class="text-muted">
    <icon v-if="icon" class="mr-1" size="16">
      <component :is="icon" />
    </icon>
    {{ value }} {{ title.toLowerCase() }}
  </span>
</template>
