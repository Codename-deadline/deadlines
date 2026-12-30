<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { Tasks } from '@vicons/fa';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import EntityProperty from '@/components/common/EntityProperty.vue';
import ViewAllCard from '@/components/common/ViewAllCard.vue';
import QueryError from '@/components/home/common/QueryError.vue';
import RoleTag from '@/components/home/common/RoleTag.vue';
import UserAvatar from '@/components/home/common/UserAvatar.vue';
import EntityOverview from '@/components/scopes/layout/pages/EntityOverview.vue';
import OrganizationMainCard from '@/components/scopes/organization/cards/OrganizationMainCard.vue';
import { useOrganizationMembers } from '@/composables/organizations/useOrganizations';
import { useOrganizationThreads } from '@/composables/threads/useThreads';
import { ORGANIZATION_KEY } from '@/constants/providerKeys';
import { PREVIEW_ITEMS } from '@/constants/virtualList';
import { injectOrThrow } from '@/utils';

definePage({
  name: "organization-overview",
});

const { t } = useI18n();

const organization = injectOrThrow(ORGANIZATION_KEY);
const orgId = computed(() => organization.value?.id ?? 0);
const threads = useOrganizationThreads(orgId);
const members = useOrganizationMembers(orgId, { page: 0, size: PREVIEW_ITEMS });
</script>

<template>
  <EntityOverview
    :entity-card="OrganizationMainCard"
    :entity="organization"
  >
    <QueryError :error="threads.error.value" :loading="threads.isLoading.value" @retry="threads.retry()" />
    <ViewAllCard
      v-if="!threads.error.value || threads.items.value.length"
      :item-name="t('navigation.buttons.threads')"
      :items="threads.items.value"
      :item-key="item => item.id"
      :items-total="organization?.stats.threads"
      :items-to-render="PREVIEW_ITEMS"
      :loading="threads.isLoading.value"
      :to="{ name: 'organization-threads', params: { orgId } }"
    >
      <template #item="{ item }">
        <router-link
          :to="{ name: 'thread-overview', params: { thrId: item.id } }"
          class="flex items-center justify-between border rounded-xl p-3 border-border-default hover:bg-button-hover"
        >
          <span class="flex items-center gap-2">
            <icon :size="16">
              <Tasks/>
            </icon>
            <h3 class="text-base">{{ item.title }}</h3>
          </span>
          <EntityProperty :title="'deadlines'" :value="item.stats.events"/>
        </router-link>
      </template>
    </ViewAllCard>

    <QueryError :error="members.error.value" :loading="members.isLoading.value" @retry="members.refetch()" />
    <ViewAllCard
      v-if="!members.error.value || members.members.value.length"
      :item-name="t('scopes.common.members')"
      :items="members.members.value"
      :item-key="item => item.user.id"
      :items-total="organization?.stats.members"
      :items-to-render="PREVIEW_ITEMS"
      :loading="members.isLoading.value"
      :to="{ name: 'organization-people', params: { orgId } }"
    >
      <template #item="{ item }">
        <div class="flex items-center justify-between gap-3 py-2">
          <UserAvatar :user="item.user" />
          <RoleTag scope-type="organization" :scope-role="item.role" />
        </div>
      </template>
    </ViewAllCard>
  </EntityOverview>
</template>
