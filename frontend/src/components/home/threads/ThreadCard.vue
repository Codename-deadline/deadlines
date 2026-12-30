<script setup lang="ts">
import { Cog, UserFriends } from "@vicons/fa";
import { NButton, NProgress } from "naive-ui";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import type { ThreadWithRoleModel } from "@/api/adapters/thread";
import type { ThreadStats } from "@/api/generated/models";
import { hasAnyEditPermission } from "@/utils/permissions";
import EntityCard from "../common/EntityCard.vue";
import EntityCardTitleLink from "../common/EntityCardTitleLink.vue";
import RoleTag from "../common/RoleTag.vue";
import ScopeHierarchy from "../common/ScopeHierarchy.vue";

const { t } = useI18n();
const router = useRouter();

defineProps<{
  entity: ThreadWithRoleModel;
}>();

const calculateCompletionPercentage = (stats: ThreadStats): number => {
  if (stats.events === 0) return 0;
  return Math.round((stats.completedEvents / stats.events) * 100)
}
</script>

<template>
  <entity-card>
    <template #header>
      <div class="flex min-w-0 w-full justify-between items-center">
        <div class="flex min-w-0 flex-1 items-center space-x-3">
          <entity-card-title-link :title="entity.title" :entity-id="entity.id" scope-type="thread" />
          <role-tag class="shrink-0" scope-type="thread" :scope-role="entity.role" />
        </div>
        <div class="flex shrink-0 space-x-3 ml-4">
          <n-button
            role="button"
            v-if="hasAnyEditPermission({ ...entity.permissions })"
            :aria-label="t('scopes.common.form-sections.settings')"
            @click.stop="router.push({ name: 'thread-settings', params: { thrId: entity.id } })"
            text
          >
            <template #icon>
              <icon class="">
                <Cog/>
              </icon>
            </template>
          </n-button>
        </div>
      </div>
      <ScopeHierarchy
        class="col-start-2"
        :scope-id="entity.id"
      />
    </template>
     <template #body>
      <div class="width-full progress-bar mt-3 description">
        <div class="flex justify-between">
          <div>{{ t("scopes.thread.x-of-total-events-done", {
            done: entity.stats.completedEvents,
            total: entity.stats.events
          }) }}</div>
          <div>
            {{ calculateCompletionPercentage(entity.stats) }} %
          </div>
        </div>
        <n-progress
          class="my-2"
          type="line"
          :percentage="calculateCompletionPercentage(entity.stats)"
          :show-indicator="false"
        />
      </div>
    </template>
    <template #footer>
      <div class="flex items-center">
        <icon class="mr-2" size="16">
          <UserFriends />
        </icon>
        {{ entity.stats.assignees }} {{ t('scopes.common.assignees').toLowerCase() }}
      </div>
    </template>
  </entity-card>
</template>
