<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { useI18n } from "vue-i18n";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import EventSettings from "@/components/scopes/event/EventSettings.vue";
import { EVENT_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";

definePage({
  name: "event-settings",
});

const event = injectOrThrow(EVENT_KEY);
const { t } = useI18n();
</script>

<template>
  <SectionHeader :title="t('scopes.common.form-sections.settings')" hide-description class="mb-4" />
  <EventSettings v-if="event" :entity="event" :key="event.id" class="pb-20 landscape-mobile:pb-6" />
</template>
