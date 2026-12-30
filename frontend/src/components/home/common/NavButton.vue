<script setup lang="ts">
import { useWindowSize } from "@vueuse/core";
import { NBadge } from "naive-ui";
import { type Component, computed } from "vue";
import { useI18n } from "vue-i18n";
import { usePendingInvitationCount } from "@/composables/invitations/useInvitations";
import type { MainSection } from "@/types/navigation";

defineProps<{
  section: MainSection;
  textSelector: string;
  icon: Component;
  isActive: boolean;
}>();

const emit = defineEmits<(e: "click", id: MainSection) => void>();
const { pendingCount } = usePendingInvitationCount();

const { t } = useI18n();
const { width, height } = useWindowSize();
const iconSize = computed(() => {
  // 640 is tied to the "sm" query
  if (width.value < 640 || height.value < 720) return 32;
  return 20;
})
</script>

<template>
  <button
    type="button"
    @click="emit('click', section)"
    class="rounded-lg ease-out duration-200 hover:cursor-pointer p-2 hover:bg-accent/10 hover:text-accent-active"
    :class="{ 'bg-accent/15 text-accent-active': isActive }"
  >
    <div class="flex flex-col items-center space-y-0.5">
      <n-badge
        color="var(--app-color-accent-active)"
        :value="section === 'invitations' ? pendingCount : 0"
      >
        <Icon :size="iconSize">
          <component :is="icon"/>
        </Icon>
      </n-badge>
      <span class="
        hidden sm:block capitalize
        landscape-mobile:hidden
      ">{{ t(textSelector) }}</span>
    </div>
  </button>
</template>

<style scoped>
:deep(.n-badge-sup) {
  color: var(--app-color-on-accent);
  box-shadow: 0 0 0 2px var(--app-color-surface);
}
</style>
