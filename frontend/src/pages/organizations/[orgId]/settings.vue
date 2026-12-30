<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { NSpin } from "naive-ui";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import QueryError from "@/components/home/common/QueryError.vue";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import OrganizationSettings from "@/components/scopes/organization/OrganizationSettings.vue";
import { useOrganization } from "@/composables/organizations/useOrganizations";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "organization-settings",
});

const route = useRoute("organization-settings");
const orgId = computed(() => parsePositiveRouteId(route.params.orgId) ?? 0);
const { organization, error, isLoading, refetch } = useOrganization(orgId);
const { t } = useI18n();
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4 pb-20 landscape-mobile:pb-6">
    <SectionHeader :title="t('scopes.common.form-sections.settings')" hide-description />
    <QueryError :error="error" :loading="isLoading" @retry="refetch()" />
    <OrganizationSettings v-if="organization" :key="organization.id" :entity="organization" />
    <div v-else-if="isLoading" class="flex justify-center py-10">
      <n-spin />
    </div>
  </div>
</template>
