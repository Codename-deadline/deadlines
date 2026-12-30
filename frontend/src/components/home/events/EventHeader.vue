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
    class="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-y-0"
  >
    <EventStateIcon :state="state" :size="iconSize" />

    <component
      :is="headerType"
      class="min-w-0 overflow-x-auto whitespace-nowrap"
      :class="{ 'description line-through': state === 'completed' }"
    >
      {{ event.title }}
    </component>

    <div class="col-start-2 row-start-2 flex items-center gap-2 sm:col-start-3 sm:row-start-1">
      <event-state-tag class="shrink-0" :state="state" />
      <role-tag class="shrink-0" scope-type="event" :scope-role="event.role" />
      <Paperclip v-if="event.stats.attachments > 0" class="description shrink-0" :size="16" />
    </div>

    <ScopeHierarchy
      class="col-start-2"
      :scope-id="event.id"
      :organization-title="parentTitles?.organization"
      :thread-title="parentTitles?.thread"
    />
  </div>
</template>
