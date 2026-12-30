<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import EntityEvents from "@/components/scopes/layout/pages/EntityEvents.vue";
import { useOrganizationEventsPage } from "@/composables/events/useEvents";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "organization-events",
});

const route = useRoute("organization-events");
const orgId = computed(() => parsePositiveRouteId(route.params.orgId) ?? 0);
const { pagination, page, clampPage } = useResponsivePagination(orgId);
const events = useOrganizationEventsPage(orgId, pagination);

watch(events.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });
const { t } = useI18n();
</script>

<template>
  <SectionHeader :title="t('scopes.event.header')" hide-description class="mb-4" />
  <EntityEvents
    v-model:page="page"
    :events="events.items.value"
    :total-pages="events.totalPages.value"
    :loading="events.isLoading.value"
    :error="events.error.value"
    @retry="events.refetch()"
  />
</template>
