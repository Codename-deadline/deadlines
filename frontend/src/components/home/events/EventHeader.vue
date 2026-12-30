<script setup lang="ts">
import { Paperclip } from '@lucide/vue';
import { computed } from 'vue';
import type { EventModel } from '@/api/adapters/event';
import { computeEventState } from '@/utils/state';
import RoleTag from '../common/RoleTag.vue';
import ScopeHierarchy from '../common/ScopeHierarchy.vue';
import EventStateIcon from './EventStateIcon.vue';
import EventStateTag from './EventStateTag.vue';

const props = withDefaults(
  defineProps<{
    event: EventModel
    parentTitles?: { organization?: string, thread?: string },
    headerType: "h1" | "h3"
    iconSize?: number
  }>(),
  {
    iconSize: 24
  }
);

const state = computed(() => computeEventState(props.event))
</script>

<template>
  <div
    class="grid min-w-0 flex-1 items-center gap-x-2 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-y-0"
    :class="headerType === 'h1' ? 'grid-cols-1 landscape-mobile:grid-cols-1' : 'grid-cols-[auto_minmax(0,1fr)]'"
  >
    <EventStateIcon
      :state="state"
      :size="iconSize"
      :class="headerType === 'h1' ? 'hidden sm:block landscape-mobile:hidden' : undefined"
    />

    <component
      :is="headerType"
      class="min-w-0"
      :class="[
        headerType === 'h1'
          ? 'wrap-anywhere text-2xl sm:col-start-2 sm:text-[2rem] landscape-mobile:col-start-1'
          : 'overflow-x-auto whitespace-nowrap',
        { 'description line-through': state === 'completed' },
      ]"
    >
      {{ event.title }}
    </component>

    <div
      class="row-start-2 flex items-center gap-2 sm:col-start-3 sm:row-start-1"
      :class="headerType === 'h1'
        ? 'col-start-1 flex-wrap landscape-mobile:col-start-1 landscape-mobile:row-start-2'
        : 'col-start-2'"
    >
      <event-state-tag class="shrink-0" :state="state" />
      <role-tag class="shrink-0" scope-type="event" :scope-role="event.role" />
      <Paperclip v-if="event.stats.attachments > 0" class="description shrink-0" :size="16" />
    </div>

    <ScopeHierarchy
      :class="headerType === 'h1'
        ? 'col-start-1 wrap-anywhere sm:col-start-2 sm:col-span-2 landscape-mobile:col-start-1 landscape-mobile:col-span-1'
        : 'col-start-2'"
      :scope-id="event.id"
      :organization-title="parentTitles?.organization"
      :thread-title="parentTitles?.thread"
    />
  </div>
</template>
