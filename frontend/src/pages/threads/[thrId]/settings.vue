<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import ThreadSettings from "@/components/scopes/thread/ThreadSettings.vue";
import { THREAD_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";

definePage({
  name: "thread-settings",
});

const thread = injectOrThrow(THREAD_KEY);
</script>

<template>
  <ThreadSettings v-if="thread" :entity="thread" :key="thread.id" class="pb-20 landscape-mobile:pb-6" />
</template>
