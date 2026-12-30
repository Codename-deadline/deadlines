<script setup lang="ts">
import { Plus } from "@vicons/fa";
import { Icon } from "@vicons/utils";
import { NButton } from "naive-ui";

withDefaults(defineProps<{
  title: string;
  description?: string;
  hideDescription?: boolean;
  buttonLabel?: string;
}>(), {
  hideDescription: false,
});

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <header class="flex flex-col w-full sm:flex-row sm:justify-between sm:items-center">
    <div>
      <h2>{{ title }}</h2>
      <div v-if="!hideDescription && description" class="description">{{ description }}</div>
    </div>
    <div v-if="buttonLabel" class="mt-3 sm:mt-0">
      <n-button
        role="button"
        @click="emit('action')"
        type="info"
        class="rounded-lg! w-full! sm:w-fit"
      >
        <template #icon>
          <Icon>
            <Plus />
          </Icon>
        </template>
        {{ buttonLabel }}
      </n-button>
    </div>
  </header>
</template>
