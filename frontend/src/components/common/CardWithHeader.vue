<script setup lang="ts">
import { NCard } from 'naive-ui';

defineProps<{
  title: string;
}>()
</script>

<template>
  <!-- TODO: Replace with n-card #extra-header? Too big of a padding between header and body in n-card impl  -->
  <n-card class="card">
    <header class="flex justify-between items-center mb-3">
      <h2 class="text-xl">{{ title }}</h2>
      <slot name="header-right"/>
    </header>
    <slot/>
  </n-card>
</template>
