<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { NModal } from "naive-ui";
import { computed, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import CreateThreadDialog from "@/components/home/threads/CreateThreadDialog.vue";
import EntityThreads from "@/components/scopes/layout/pages/EntityThreads.vue";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { useOrganizationThreadsPage } from "@/composables/threads/useThreads";
import { ORGANIZATION_KEY } from "@/constants/providerKeys";
import emitter from "@/plugins/emitter";
import { injectOrThrow } from "@/utils";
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
const { t } = useI18n();
const organization = injectOrThrow(ORGANIZATION_KEY);
const canCreateThread = computed(() => organization.value?.id === orgId.value && organization.value.permissions.createThreads);
const showCreateDialog = ref(false);
const closeCreateDialog = () => { showCreateDialog.value = false; };
emitter.on("closeCreateEntityDialog", closeCreateDialog);
onUnmounted(() => emitter.off("closeCreateEntityDialog", closeCreateDialog));
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4 pb-20 landscape-mobile:pb-6">
    <SectionHeader
      :title="t('scopes.thread.header')"
      hide-description
      :button-label="canCreateThread ? t('actions.create') : undefined"
      @action="showCreateDialog = true"
    />
    <EntityThreads
      v-model:page="page"
      :threads="threads.items.value"
      :total-pages="threads.totalPages.value"
      :loading="threads.isLoading.value"
      :error="threads.error.value"
      @retry="threads.refetch()"
    />
    <n-modal v-if="canCreateThread" v-model:show="showCreateDialog">
      <CreateThreadDialog :organization-id="orgId" class="w-11/12! max-w-xl rounded-xl!" />
    </n-modal>
  </div>
</template>
