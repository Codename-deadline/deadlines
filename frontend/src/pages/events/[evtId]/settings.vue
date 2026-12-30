<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import EventSettings from "@/components/scopes/event/EventSettings.vue";
import { EVENT_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";

definePage({
  name: "event-settings",
});

const event = injectOrThrow(EVENT_KEY);
</script>

<template>
  <EventSettings v-if="event" :entity="event" :key="event.id" class="pb-20 landscape-mobile:pb-6" />
</template>
