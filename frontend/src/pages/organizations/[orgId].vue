<script setup lang="ts">
import { computed, provide, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ScopePageLayout from '@/components/scopes/layout/ScopePageLayout.vue';
import { useOrganization } from '@/composables/organizations/useOrganizations';
import { useScopeTabsBuilder } from '@/composables/shared/useScopeTabsBuilder';
import { ORGANIZATION_KEY } from '@/constants/providerKeys';
import { hasAnyEditPermission } from '@/utils/permissions';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/organizations/[orgId]")
const router = useRouter();

const orgId = computed(() => parsePositiveRouteId(route.params.orgId) ?? 0);
watch(orgId, (id) => {
  if (!id) router.replace({ name: "/" });
}, { immediate: true });
const { organization } = useOrganization(orgId);
provide(ORGANIZATION_KEY, organization);

const buildTabs = useScopeTabsBuilder();
const tabs = computed(() => buildTabs({
  scope: "organization",
  id: orgId.value,
  canEdit: hasAnyEditPermission({ ...organization.value?.permissions }),
  peopleCount: organization.value?.stats.members,
  extraTabs: [
    { section: "threads", count: organization.value?.stats.threads },
    { section: "events", count: organization.value?.stats.events },
  ],
}));
</script>

<template>
  <scope-page-layout :tabs="tabs">
    <router-view />
  </scope-page-layout>
</template>
