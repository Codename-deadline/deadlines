<script setup lang="ts">
import { BookOpenIcon, CalendarClock, SettingsIcon, Users } from '@lucide/vue';
import { NSpin } from 'naive-ui';
import { computed, provide, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import QueryError from '@/components/home/common/QueryError.vue';
import ScopePageLayout, { type EntityPageTab } from '@/components/scopes/layout/ScopePageLayout.vue';
import { useThread } from '@/composables/threads/useThreads';
import { THREAD_KEY } from '@/constants/providerKeys';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/threads/[thrId]");
const router = useRouter();

const thrId = computed(() => parsePositiveRouteId(route.params.thrId) ?? 0);
watch(thrId, (id) => {
  if (!id) router.replace({ name: "/threads/" });
}, { immediate: true });
const { thread, error, isLoading, refetch } = useThread(thrId);
provide(THREAD_KEY, thread);

const { t } = useI18n();
const tabs = computed(() => [
  {
    label: t("navigation.buttons.overview"),
    icon: BookOpenIcon,
    to: {
      name: "thread-overview",
      params: { thrId: thrId.value },
    },
  },
  {
    label: t("navigation.buttons.events"),
    icon: CalendarClock,
    count: thread.value?.stats.events,
    to: {
      name: "thread-events",
      params: { thrId: thrId.value },
    },
  },
  {
    label: t("navigation.buttons.people"),
    icon: Users,
    count: thread.value?.stats.assignees,
    to: {
      name: "thread-people",
      params: { thrId: thrId.value },
    },
  },
  {
    label: t("scopes.common.form-sections.settings"),
    icon: SettingsIcon,
    to: {
      name: "thread-settings",
      params: { thrId: thrId.value },
    },
  },
] satisfies EntityPageTab[]);
</script>

<template>
  <scope-page-layout :tabs="tabs">
    <QueryError :error="error" :loading="isLoading" @retry="refetch()" />
    <router-view v-if="thread" :key="thread.id" />
    <div v-else-if="isLoading" class="flex justify-center py-10">
      <n-spin />
    </div>
  </scope-page-layout>
</template>
