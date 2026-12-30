<script setup lang="ts">
import { ListTodo } from '@lucide/vue';
import { NCard, NIconWrapper, NProgress } from 'naive-ui';
import { useI18n } from 'vue-i18n';
import type { ThreadWithRoleModel } from '@/api/adapters';
import BulletList from '@/components/common/BulletList.vue';
import EntityProperty from '@/components/common/EntityProperty.vue';
import RoleTag from '@/components/home/common/RoleTag.vue';
import ScopeHierarchy from '@/components/home/common/ScopeHierarchy.vue';

defineProps<{
  entity: ThreadWithRoleModel
}>();

const { t } = useI18n();
</script>


<template>
  <n-card class="card">
    <section class="flex items-center gap-3">
      <div class="hidden shrink-0 sm:block">
        <n-icon-wrapper :size="48" :border-radius="16">
          <ListTodo :size="24" />
        </n-icon-wrapper>
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 class="min-w-0 max-w-full wrap-anywhere text-2xl sm:text-[2rem]">{{ entity.title }}</h1>
          <RoleTag class="shrink-0" scope-type="thread" :scope-role="entity.role" />
        </div>
        <BulletList>
          <ScopeHierarchy :scope-id="entity.id"/>
          <EntityProperty :title="t('scopes.common.assignees')" :value="entity.stats.assignees"/>
          <EntityProperty :title="t('scopes.event.header')" :value="entity.stats.events"/>
        </BulletList>
      </div>
    </section>
    <div class="mt-4 flex flex-col gap-2">
      <span class="text-sm text-muted">{{ t('scopes.thread.x-of-total-events-done', { done: entity.stats.completedEvents, total: entity.stats.events }) }}</span>
      <n-progress type="line" :percentage="entity.stats.events ? Math.round(entity.stats.completedEvents / entity.stats.events * 100) : 0" />
    </div>
  </n-card>
</template>
