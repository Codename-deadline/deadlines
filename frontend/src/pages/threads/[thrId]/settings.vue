<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { useI18n } from "vue-i18n";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import ThreadSettings from "@/components/scopes/thread/ThreadSettings.vue";
import { THREAD_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";

definePage({
  name: "thread-settings",
});

const thread = injectOrThrow(THREAD_KEY);
const { t } = useI18n();
</script>

<template>
  <SectionHeader :title="t('scopes.common.form-sections.settings')" hide-description class="mb-4" />
  <ThreadSettings v-if="thread" :entity="thread" :key="thread.id" class="pb-20 landscape-mobile:pb-6" />
</template>
