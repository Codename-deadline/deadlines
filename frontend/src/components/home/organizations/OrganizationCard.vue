<script setup lang="ts">
import { Cog, UserFriends } from "@vicons/fa";
import { NButton } from "naive-ui";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import type { OrganizationListModel } from "@/api/adapters/organization";
import OrganizationIcon from "@/components/common/organization/OrganizationIcon.vue";
import OrganizationVisibility from "@/components/common/organization/OrganizationVisibility.vue";
import { hasAnyEditPermission } from "@/utils/permissions";
import EntityCard from "../common/EntityCard.vue";
import EntityCardTitleLink from "../common/EntityCardTitleLink.vue";
import RoleTag from "../common/RoleTag.vue";
import ScopeHierarchy from "../common/ScopeHierarchy.vue";

const { t } = useI18n();
const router = useRouter();

defineProps<{
  entity: OrganizationListModel;
}>();
</script>

<template>
  <entity-card>
    <template #header>
      <div class="flex w-full justify-between">
        <OrganizationIcon />
        <div>
          <div class="flex space-x-3!">
            <n-button
              v-if="hasAnyEditPermission({ ...entity.permissions })"
              :aria-label="t('scopes.common.form-sections.settings')"
              @click.stop="router.push({ name: 'organization-settings', params: { orgId: entity.id } })"
              text
            >
              <template #icon>
                <icon>
                  <Cog/>
                </icon>
              </template>
            </n-button>
            <role-tag scope-type="organization" :scope-role="entity.role" />
          </div>
        </div>
      </div>
      <div class="mt-3">
        <entity-card-title-link :title="entity.title" :entity-id="entity.id" scope-type="organization"/>
        <OrganizationVisibility :visibility="entity.type" />
      </div>
    </template>
    <template #footer>
      <span class="flex space-x-3">
        <div class="flex items-center">
          <icon class="mr-2" size="16">
            <UserFriends />
          </icon>
          {{entity.stats.members}} {{ t('scopes.common.members').toLowerCase() }}
        </div>
        <div>
          {{entity.stats.threads}} {{ t('scopes.thread.header').toLowerCase() }}
        </div>
      </span>
      <ScopeHierarchy :scope-id="entity.id" />
    </template>
  </entity-card>
</template>
