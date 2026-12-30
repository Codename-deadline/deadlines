<script setup lang="ts">
import { BookOpenIcon, SettingsIcon, Users } from '@lucide/vue';
import { NSpin } from 'naive-ui';
import { computed, provide, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import QueryError from '@/components/home/common/QueryError.vue';
import SubHeader from '@/components/SubHeader.vue';
import ScopePageLayout, { type EntityPageTab } from '@/components/scopes/layout/ScopePageLayout.vue';
import { useEvent } from '@/composables/events/useEvents';
import { EVENT_KEY } from '@/constants/providerKeys';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/events/[evtId]");
const router = useRouter();

const evtId = computed(() => parsePositiveRouteId(route.params.evtId) ?? 0);
watch(evtId, (id) => {
  if (!id) router.replace({ name: "/events/" });
}, { immediate: true });
const { event, error, isLoading, refetch } = useEvent(evtId);
provide(EVENT_KEY, event);

const { t } = useI18n();
const tabs = computed(() => [
  {
    label: t("navigation.buttons.overview"),
    icon: BookOpenIcon,
    to: {
      name: "event-overview",
      params: { evtId: evtId.value },
    },
  },
  {
    label: t("navigation.buttons.people"),
    icon: Users,
    count: event.value?.stats.assignees,
    to: {
      name: "event-people",
      params: { evtId: evtId.value },
    },
  },
  {
    label: t("scopes.common.form-sections.settings"),
    icon: SettingsIcon,
    to: {
      name: "event-settings",
      params: { evtId: evtId.value },
    },
  },
] satisfies EntityPageTab[]);
</script>

<template>
  <scope-page-layout :tabs="tabs">
    <SubHeader :fallback="{ name: '/events/' }" class="mb-4" />
    <QueryError :error="error" :loading="isLoading" @retry="refetch()" />
    <router-view v-if="event" :key="event.id" />
    <div v-else-if="isLoading" class="flex justify-center py-10">
      <n-spin />
    </div>
  </scope-page-layout>
</template>
