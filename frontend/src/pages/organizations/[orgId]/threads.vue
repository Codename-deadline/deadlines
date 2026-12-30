<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { computed, watch } from "vue";
import { useRoute } from "vue-router";
import EntityThreads from "@/components/scopes/layout/pages/EntityThreads.vue";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { useOrganizationThreadsPage } from "@/composables/threads/useThreads";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "organization-threads",
});

const route = useRoute("organization-threads");
const orgId = computed(() => parsePositiveRouteId(route.params.orgId) ?? 0);
const { pagination, page, clampPage } = useResponsivePagination(orgId);
const threads = useOrganizationThreadsPage(orgId, pagination);

watch(threads.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });
</script>

<template>
  <EntityThreads
    v-model:page="page"
    :threads="threads.items.value"
    :total-pages="threads.totalPages.value"
    :loading="threads.isLoading.value"
    :error="threads.error.value"
    @retry="threads.refetch()"
  />
</template>
