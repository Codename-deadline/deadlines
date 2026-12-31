<script setup lang="ts">
import { NSpin } from 'naive-ui';
import { computed, provide, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import QueryError from '@/components/home/common/QueryError.vue';
import ScopePageLayout from '@/components/scopes/layout/ScopePageLayout.vue';
import { useScopeTabsBuilder } from '@/composables/shared/useScopeTabsBuilder';
import { useThread } from '@/composables/threads/useThreads';
import { THREAD_KEY } from '@/constants/providerKeys';
import { hasAnyEditPermission } from '@/utils/permissions';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/threads/[thrId]");
const router = useRouter();

const thrId = computed(() => parsePositiveRouteId(route.params.thrId) ?? 0);
watch(thrId, (id) => {
  if (!id) router.replace({ name: "/threads/" });
}, { immediate: true });
const { thread, error, isLoading, refetch } = useThread(thrId);
provide(THREAD_KEY, thread);

const buildTabs = useScopeTabsBuilder();
const tabs = computed(() => buildTabs({
  scope: "thread",
  id: thrId.value,
  canEdit: hasAnyEditPermission({ ...thread.value?.permissions }),
  peopleCount: thread.value?.stats.assignees,
  extraTabs: [
    { section: "events", count: thread.value?.stats.events },
  ],
}));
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
