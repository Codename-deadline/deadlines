<script setup lang="ts">
import { BookOpenIcon } from '@lucide/vue';
import { computed, provide } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import ScopePageLayout, { type EntityPageTab } from '@/components/scopes/layout/ScopePageLayout.vue';
import { useThread } from '@/composables/threads/useThreads';
import { THREAD_KEY } from '@/constants/providerKeys';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/threads/[thrId]")

const thrId = computed(() => parsePositiveRouteId(route.params.thrId)!);
if (thrId.value === null) {
  // TODO: Handle error
  throw {"dsadsadas": "Dsa"};
}
const { thread } = useThread(thrId);
provide(THREAD_KEY, thread);

const { t } = useI18n();
const tabs = computed(() => [
  {
    label: t("overview"),
    icon: BookOpenIcon,
    to: {
      name: "thread-overview",
      params: { thrId: thrId.value },
    },
  },
  // {
  //   label: t("events"),
  //   icon: CalendarClock,
  //   count: thread.value?.stats.events,
  //   to: {
  //     name: "thread-events",
  //     params: { orgId: thrId.value },
  //   },
  // },
  // {
  //   label: t("people"),
  //   icon: Users,
  //   count: thread.value?.stats.assignees,
  //   to: {
  //     name: "thread-people",
  //     params: { orgId: thrId.value },
  //   },
  // },
  // {
  //   label: t("settings"),
  //   icon: SettingsIcon,
  //   to: {
  //     name: "thread-settings",
  //     params: { orgId: thrId.value },
  //   },
  // },
] satisfies EntityPageTab[]);
</script>

<template>
  <scope-page-layout :tabs="tabs">
    <router-view />
  </scope-page-layout>
</template>
