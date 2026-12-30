<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { NTabPane, NTabs } from "naive-ui";
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import CenteredPageLayout from "@/components/CenteredPageLayout.vue";
import QueryError from "@/components/home/common/QueryError.vue";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import InvitationList from "@/components/home/invitations/InvitationList.vue";
import { usePendingInvitationCount } from "@/composables/invitations/useInvitations";

const { t } = useI18n();
const pendingInvitations = usePendingInvitationCount();

const activeTab = ref<"received" | "sent">("received");
</script>

<template>
  <centered-page-layout>
    <div class="landscape-mobile:flex landscape-mobile:h-full landscape-mobile:min-h-0 landscape-mobile:flex-col">
      <section-header
        :title="t('scopes.invitation.header')"
        :description="t('scopes.invitation.description')"
        class="shrink-0"
      />
      <n-tabs v-model:value="activeTab" class="mt-3">
        <!-- https://github.com/tusen-ai/naive-ui/issues/8197 -->
        <n-tab-pane name="received">
          <template #tab>{{ t('scopes.invitation.received') }}</template>
        </n-tab-pane>
        <n-tab-pane name="sent">
          <template #tab>{{ t('scopes.invitation.sent') }}</template>
        </n-tab-pane>
      </n-tabs>
      <div class="mt-3 mb-4 landscape-mobile:mb-0 landscape-mobile:flex landscape-mobile:min-h-0 landscape-mobile:flex-1 landscape-mobile:flex-col">
        <QueryError :error="pendingInvitations.error.value" :loading="pendingInvitations.isLoading.value" @retry="pendingInvitations.refetch()" />
        <InvitationList :key="activeTab" :variant="activeTab" />
      </div>
    </div>
  </centered-page-layout>
</template>
