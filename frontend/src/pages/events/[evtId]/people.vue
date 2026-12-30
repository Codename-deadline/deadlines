<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { useMessage } from "naive-ui";
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { toEventRole } from "@/api/adapters/event";
import type { MemberModel } from "@/api/adapters/user";
import type { UserScopeResponseRole as AnyRole } from "@/api/generated/models";
import QueryError from "@/components/home/common/QueryError.vue";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import EntityPeople from "@/components/scopes/layout/pages/EntityPeople.vue";
import { useEventMutations } from "@/composables/events/useEventMutations";
import { useEventAssignees } from "@/composables/events/useEvents";
import { useRequestError } from "@/composables/shared/useRequestError";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { useThread } from "@/composables/threads/useThreads";
import { EVENT_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "event-people",
});

const route = useRoute("event-people");
const evtId = computed(() => parsePositiveRouteId(route.params.evtId) ?? 0);
const event = injectOrThrow(EVENT_KEY);
const { t } = useI18n();
const message = useMessage();
const displayError = useRequestError();
const { role, removeAssignee, addAssignee } = useEventMutations(() => event.value?.threadId ?? 0);
const isSaving = computed(() => role.isLoading.value || removeAssignee.isLoading.value);

const canManageMembers = computed(() => event.value?.id === evtId.value && event.value.permissions.manageAssignees);
const parentThread = useThread(() => canManageMembers.value ? event.value?.threadId ?? 0 : 0);
const organizationId = computed(() => parentThread.thread.value?.organizationId);

const { pagination, page, pageSize, clampPage } = useResponsivePagination(evtId);
const members = useEventAssignees(evtId, pagination);

watch(members.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });

const handleInvitationSubmission = async (username: string, newRole: AnyRole) => {
  await addAssignee.mutateAsync({
    eventId: evtId.value,
    addEventAssigneeRequest: { username, role: toEventRole(newRole) },
  });
  message.success(t("scopes.toasts.member-invited"));
};

const handleRoleUpdate = async (member: MemberModel, newRole: AnyRole) => {
  if (!canManageMembers.value || member.role === newRole || isSaving.value) return;

  try {
    await role.mutateAsync({
      eventId: evtId.value,
      changeRoleRequest: {
        subjectUsername: member.user.username,
        newRole: toEventRole(newRole),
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
      eventId: evtId.value,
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
  <QueryError
    v-if="canManageMembers"
    :error="parentThread.error.value"
    :loading="parentThread.isLoading.value"
    @retry="parentThread.refetch()"
  />
  <EntityPeople
    v-model:page="page"
    scope-type="event"
    :members="members.members.value"
    :total-members="event?.stats.assignees"
    :page-size="pageSize"
    :total-pages="members.totalPages.value"
    :loading="members.isLoading.value"
    :error="members.error.value"
    :can-manage-roles="Boolean(canManageMembers)"
    :my-role="event?.globalRole ?? event?.role ?? undefined"
    :is-saving="isSaving"
    :invitation="canManageMembers ? { submit: handleInvitationSubmission, organizationId } : undefined"
    @update-role="handleRoleUpdate"
    @remove-member="handleRemoveMember"
    @retry="members.refetch()"
  />
</template>
