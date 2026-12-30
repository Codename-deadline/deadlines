<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { NModal } from "naive-ui";
import { computed, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import CreateEventDialog from "@/components/home/events/CreateEventDialog.vue";
import EntityEvents from "@/components/scopes/layout/pages/EntityEvents.vue";
import { useThreadEventsPage } from "@/composables/events/useEvents";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { THREAD_KEY } from "@/constants/providerKeys";
import emitter from "@/plugins/emitter";
import { injectOrThrow } from "@/utils";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "thread-events",
});

const route = useRoute("thread-events");
const thrId = computed(() => parsePositiveRouteId(route.params.thrId) ?? 0);
const { pagination, page, clampPage } = useResponsivePagination(thrId);
const events = useThreadEventsPage(thrId, pagination);
const thread = injectOrThrow(THREAD_KEY);
const { t } = useI18n();
const showCreateDialog = ref(false);
const closeCreateDialog = () => { showCreateDialog.value = false; };
emitter.on("closeCreateEntityDialog", closeCreateDialog);
onUnmounted(() => emitter.off("closeCreateEntityDialog", closeCreateDialog));

watch(events.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });
</script>

<template>
  <div class="flex flex-col gap-4 pb-20 landscape-mobile:pb-6">
    <SectionHeader
      :title="t('scopes.event.header')"
      hide-description
      :button-label="thread?.permissions.createEvents ? t('actions.create') : undefined"
      @action="showCreateDialog = true"
    />
    <EntityEvents
      v-model:page="page"
      :events="events.items.value"
      :total-pages="events.totalPages.value"
      :loading="events.isLoading.value"
      :error="events.error.value"
      @retry="events.refetch()"
    />
    <n-modal v-model:show="showCreateDialog" v-if="thread?.permissions.createEvents">
      <CreateEventDialog
        :thread-id="thread.id"
        :organization-id="thread.organizationId"
        class="w-11/12! max-w-xl rounded-xl!"
      />
    </n-modal>
  </div>
</template>
