<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import ViewAllCard from '@/components/common/ViewAllCard.vue';
import QueryError from '@/components/home/common/QueryError.vue';
import RoleTag from '@/components/home/common/RoleTag.vue';
import ShortLongTimeDisplay from '@/components/home/common/ShortLongTimeDisplay.vue';
import UserAvatar from '@/components/home/common/UserAvatar.vue';
import EventStateIcon from '@/components/home/events/EventStateIcon.vue';
import EntityOverview from '@/components/scopes/layout/pages/EntityOverview.vue';
import ThreadMainCard from '@/components/scopes/thread/cards/ThreadMainCard.vue';
import { useThreadEventsPage } from '@/composables/events/useEvents';
import { useThreadAssignees } from '@/composables/threads/useThreads';
import { THREAD_KEY } from '@/constants/providerKeys';
import { PREVIEW_ITEMS } from '@/constants/virtualList';
import { useLocalizationStore } from '@/stores/LocalizationStore';
import { injectOrThrow } from '@/utils';
import { computeEventState } from '@/utils/state';

definePage({
  name: "thread-overview",
});

const { t } = useI18n();
const localizationStore = useLocalizationStore();

const thread = injectOrThrow(THREAD_KEY);
const thrId = computed(() => thread.value?.id ?? 0);

const events = useThreadEventsPage(thrId, { page: 0, size: PREVIEW_ITEMS });
const assignees = useThreadAssignees(thrId, { page: 0, size: PREVIEW_ITEMS });
</script>

<template>
  <EntityOverview
    class="pb-20 landscape-mobile:pb-6"
    :entity-card="ThreadMainCard"
    :entity="thread"
  >
    <QueryError :error="events.error.value" :loading="events.isLoading.value" @retry="events.refetch()" />
    <ViewAllCard
      v-if="!events.error.value || events.items.value.length"
      :item-name="t('navigation.buttons.events')"
      :items="events.items.value"
      :item-key="item => item.id"
      :items-total="thread?.stats.events"
      :items-to-render="PREVIEW_ITEMS"
      :loading="events.isLoading.value"
      :to="{ name: 'thread-events', params: { thrId } }"
    >
      <template #item="{ item }">
        <router-link
          :to="{ name: '/events/[evtId]', params: { evtId: item.id } }"
          class="flex items-center justify-between gap-3 border rounded-xl p-3 border-border-default hover:bg-button-hover"
        >
          <span class="flex min-w-0 items-center gap-2">
            <EventStateIcon :state="computeEventState(item)" :size="20" />
            <h3 class="break-words text-base" :class="{ 'description line-through': computeEventState(item) === 'completed' }">{{ item.title }}</h3>
          </span>
          <ShortLongTimeDisplay
            class="shrink-0"
            :class="{ 'text-status-error/80 font-bold': computeEventState(item) === 'overdue' }"
            :time="item.due"
            :time-zone="localizationStore.timeZone"
          />
        </router-link>
      </template>
    </ViewAllCard>

    <QueryError :error="assignees.error.value" :loading="assignees.isLoading.value" @retry="assignees.refetch()" />
    <ViewAllCard
      v-if="!assignees.error.value || assignees.members.value.length"
      :item-name="t('scopes.common.assignees')"
      :items="assignees.members.value"
      :item-key="item => item.user.id"
      :items-total="thread?.stats.assignees"
      :items-to-render="PREVIEW_ITEMS"
      :loading="assignees.isLoading.value"
      :to="{ name: 'thread-people', params: { thrId } }"
    >
      <template #item="{ item }">
        <div class="flex items-center justify-between gap-3 py-2">
          <UserAvatar :user="item.user" />
          <RoleTag scope-type="thread" :scope-role="item.role" />
        </div>
      </template>
    </ViewAllCard>
  </EntityOverview>
</template>
