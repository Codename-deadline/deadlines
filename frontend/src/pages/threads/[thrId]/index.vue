<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { THREAD_KEY } from '@/constants/providerKeys';
import { injectOrThrow } from '@/utils';

definePage({
  name: "thread-overview",
});

const thread = injectOrThrow(THREAD_KEY);
</script>

<template>
thread overview
</template>
