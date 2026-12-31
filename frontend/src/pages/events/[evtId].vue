<script setup lang="ts">
import { NSpin } from 'naive-ui';
import { computed, provide, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import QueryError from '@/components/home/common/QueryError.vue';
import ScopePageLayout from '@/components/scopes/layout/ScopePageLayout.vue';
import { useEvent } from '@/composables/events/useEvents';
import { useScopeTabsBuilder } from '@/composables/shared/useScopeTabsBuilder';
import { EVENT_KEY } from '@/constants/providerKeys';
import { hasAnyEditPermission } from '@/utils/permissions';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/events/[evtId]");
const router = useRouter();

const evtId = computed(() => parsePositiveRouteId(route.params.evtId) ?? 0);
watch(evtId, (id) => {
  if (!id) router.replace({ name: "/events/" });
}, { immediate: true });
const { event, error, isLoading, refetch } = useEvent(evtId);
provide(EVENT_KEY, event);

const buildTabs = useScopeTabsBuilder();
const tabs = computed(() => buildTabs({
  scope: "event",
  id: evtId.value,
  canEdit: hasAnyEditPermission({ ...event.value?.permissions }),
  peopleCount: event.value?.stats.assignees,
}));
</script>

<template>
  <scope-page-layout :tabs="tabs">
    <!-- TODO: Rethink behavior <SubHeader :fallback="{ name: '/events/' }" class="mb-4" /> -->
    <QueryError :error="error" :loading="isLoading" @retry="refetch()" />
    <router-view v-if="event" :key="event.id" />
    <div v-else-if="isLoading" class="flex justify-center py-10">
      <n-spin />
    </div>
  </scope-page-layout>
</template>
