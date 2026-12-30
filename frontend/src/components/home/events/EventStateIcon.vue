<script setup lang="ts">
import { Bell, CircleAlert, CircleCheck, CircleDot } from "@lucide/vue";
import type { EventDisplayState } from "@/types/state";

defineProps<{
  state: EventDisplayState;
  size: number;
}>();

const stateIcons = { open: CircleDot, overdue: CircleAlert, completed: CircleCheck, upcoming: Bell, occurred: Bell };
const stateColors = {
  open: "text-status-success/75",
  overdue: "text-status-error/80",
  completed: "text-status-info/75",
  upcoming: "text-status-info/75",
  occurred: "text-status-info/75",
};
</script>

<template>
  <component :is="stateIcons[state]" class="shrink-0" :class="stateColors[state]" :size="size" />
</template>
