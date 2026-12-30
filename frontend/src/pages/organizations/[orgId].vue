<script setup lang="ts">
import { BookOpenIcon, CalendarClock, ListIcon, SettingsIcon, Users } from '@lucide/vue';
import { computed, provide } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import ScopePageLayout, { type EntityPageTab } from '@/components/scopes/layout/ScopePageLayout.vue';
import { useOrganization } from '@/composables/organizations/useOrganizations';
import { ORGANIZATION_KEY } from '@/constants/providerKeys';
import { parsePositiveRouteId } from '@/utils/route';

const route = useRoute("/organizations/[orgId]")

const orgId = computed(() => parsePositiveRouteId(route.params.orgId)!);
if (orgId.value === null) {
  // TODO: Handle error
  throw {"dsadsadas": "Dsa"};
}
const { organization } = useOrganization(orgId);
provide(ORGANIZATION_KEY, organization);

const { t } = useI18n();
const tabs = computed(() => [
  {
    label: t("navigation.buttons.overview"),
    icon: BookOpenIcon,
    to: {
      name: "organization-overview",
      params: { orgId: orgId.value },
    },
  },
  {
    label: t("navigation.buttons.threads"),
    icon: ListIcon,
    count: organization.value?.stats.threads,
    to: {
      name: "organization-threads",
      params: { orgId: orgId.value },
    },
  },
  {
    label: t("navigation.buttons.events"),
    icon: CalendarClock,
    count: organization.value?.stats.threads,
    to: {
      name: "organization-events",
      params: { orgId: orgId.value },
    },
  },
  {
    label: t("navigation.buttons.people"),
    icon: Users,
    count: organization.value?.stats.members,
    to: {
      name: "organization-people",
      params: { orgId: orgId.value },
    },
  },
  {
    label: t("scopes.common.form-sections.settings"),
    icon: SettingsIcon,
    to: {
      name: "organization-settings",
      params: { orgId: orgId.value },
    },
  },
] satisfies EntityPageTab[]);
</script>

<template>
  <scope-page-layout :tabs="tabs">
    <router-view />
  </scope-page-layout>
</template>
