<script setup lang="ts">
import { NCard } from 'naive-ui';
import { useI18n } from 'vue-i18n';
import type { OrganizationModel } from '@/api/adapters';
import BulletList from '@/components/common/BulletList.vue';
import EntityProperty from '@/components/common/EntityProperty.vue';
import OrganizationIcon from '@/components/common/organization/OrganizationIcon.vue';
import OrganizationVisibility from '@/components/common/organization/OrganizationVisibility.vue';
import RoleTag from '@/components/home/common/RoleTag.vue';
import ScopeHierarchy from '@/components/home/common/ScopeHierarchy.vue';

defineProps<{
  entity: OrganizationModel
}>();

const { t } = useI18n();
</script>


<template>
  <n-card class="card">
    <section class="flex items-center gap-3">
      <div class="hidden shrink-0 sm:block">
        <OrganizationIcon />
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 class="min-w-0 max-w-full wrap-anywhere text-2xl sm:text-[2rem]">{{ entity.title }}</h1>
          <RoleTag class="shrink-0" scope-type="organization" :scope-role="entity.role" />
        </div>
        <BulletList>
          <ScopeHierarchy :scope-id="entity.id"/>
          <OrganizationVisibility :visibility="entity.type" />
          <EntityProperty :title="t('scopes.common.members')" :value="entity.stats.members"/>
          <EntityProperty :title="t('scopes.thread.header')" :value="entity.stats.threads"/>
        </BulletList>
      </div>
    </section>
  </n-card>
</template>
