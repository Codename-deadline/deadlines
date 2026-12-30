<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { useMessage } from "naive-ui";
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { toThreadRole } from "@/api/adapters/thread";
import type { MemberModel } from "@/api/adapters/user";
import type { UserScopeResponseRole as AnyRole } from "@/api/generated/models";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import EntityPeople from "@/components/scopes/layout/pages/EntityPeople.vue";
import { useRequestError } from "@/composables/shared/useRequestError";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { useThreadMutations } from "@/composables/threads/useThreadMutations";
import { useThreadAssignees } from "@/composables/threads/useThreads";
import { THREAD_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "thread-people",
});

const route = useRoute("thread-people");
const thrId = computed(() => parsePositiveRouteId(route.params.thrId) ?? 0);
const thread = injectOrThrow(THREAD_KEY);
const { t } = useI18n();
const message = useMessage();
const displayError = useRequestError();
const { role, removeAssignee, addAssignee } = useThreadMutations(() => thread.value?.organizationId ?? 0);
const isSaving = computed(() => role.isLoading.value || removeAssignee.isLoading.value);

const canManageMembers = computed(() => thread.value?.id === thrId.value && thread.value.permissions.manageAssignees);

const { pagination, page, pageSize, clampPage } = useResponsivePagination(thrId);
const members = useThreadAssignees(thrId, pagination);

watch(members.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });

const handleInvitationSubmission = async (username: string, newRole: AnyRole) => {
  await addAssignee.mutateAsync({
    threadId: thrId.value,
    addThreadAssigneeRequest: { username, role: toThreadRole(newRole) },
  });
  message.success(t("scopes.toasts.member-invited"));
};

const handleRoleUpdate = async (member: MemberModel, newRole: AnyRole) => {
  if (!canManageMembers.value || member.role === newRole || isSaving.value) return;

  try {
    await role.mutateAsync({
      threadId: thrId.value,
      changeRoleRequest: {
        subjectUsername: member.user.username,
        newRole: toThreadRole(newRole),
      },
    });
    message.success(t("scopes.toasts.role-assigned"));
  } catch (error) {
    displayError(error);
  }
};

const handleRemoveMember = async (member: MemberModel) => {
  if (!canManageMembers.value || isSaving.value) return;

  try {
    await removeAssignee.mutateAsync({
      threadId: thrId.value,
      assigneeUsername: member.user.username,
    });
    message.success(t("scopes.toasts.member-removed"));
  } catch (error) {
    displayError(error);
  }
};
</script>

<template>
  <SectionHeader :title="t('navigation.buttons.people')" hide-description class="mb-4" />
  <EntityPeople
    v-model:page="page"
    scope-type="thread"
    :members="members.members.value"
    :total-members="thread?.stats.assignees"
    :page-size="pageSize"
    :total-pages="members.totalPages.value"
    :loading="members.isLoading.value"
    :error="members.error.value"
    :can-manage-roles="Boolean(canManageMembers)"
    :my-role="thread?.globalRole ?? thread?.role ?? undefined"
    :is-saving="isSaving"
    :invitation="canManageMembers ? { submit: handleInvitationSubmission, organizationId: thread?.organizationId } : undefined"
    @update-role="handleRoleUpdate"
    @remove-member="handleRemoveMember"
    @retry="members.refetch()"
  />
</template>
