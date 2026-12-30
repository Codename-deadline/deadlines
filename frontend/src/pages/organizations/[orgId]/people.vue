<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { useMessage } from "naive-ui";
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { toOrganizationRole } from "@/api/adapters/organization";
import type { MemberModel } from "@/api/adapters/user";
import type { UserScopeResponseRole as AnyRole } from "@/api/generated/models";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import EntityPeople from "@/components/scopes/layout/pages/EntityPeople.vue";
import { useOrganizationMutations } from "@/composables/organizations/useOrganizationMutations";
import { useOrganizationMembers } from "@/composables/organizations/useOrganizations";
import { useRequestError } from "@/composables/shared/useRequestError";
import { useResponsivePagination } from "@/composables/shared/useResponsivePagination";
import { ORGANIZATION_KEY } from "@/constants/providerKeys";
import { injectOrThrow } from "@/utils";
import { parsePositiveRouteId } from "@/utils/route";

definePage({
  name: "organization-people",
});

const route = useRoute("organization-people");
const orgId = computed(() => parsePositiveRouteId(route.params.orgId) ?? 0);
const organization = injectOrThrow(ORGANIZATION_KEY);
const { t } = useI18n();
const message = useMessage();
const displayError = useRequestError();
const { role, removeMember, invite } = useOrganizationMutations();
const isSaving = computed(() => role.isLoading.value || removeMember.isLoading.value);

const canManageMembers = computed(() => Boolean(
  organization.value?.id === orgId.value
  && organization.value.type !== "PERSONAL"
  && organization.value.permissions.manageRoles
));
const canInvite = computed(() => Boolean(
  organization.value?.id === orgId.value
  && organization.value.type !== "PERSONAL"
  && organization.value.permissions.invite
));

const { pagination, page, pageSize, clampPage } = useResponsivePagination(orgId);
const members = useOrganizationMembers(orgId, pagination);

watch(members.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });

const handleInvitationSubmission = async (username: string, newRole: AnyRole) => {
  await invite.mutateAsync({
    organizationId: orgId.value,
    memberInvitationRequest: { username, role: toOrganizationRole(newRole) },
  });
  message.success(t("scopes.toasts.member-invited"));
};

const handleRoleUpdate = async (member: MemberModel, newRole: AnyRole) => {
  if (!canManageMembers.value || member.role === newRole || isSaving.value) return;

  try {
    await role.mutateAsync({
      organizationId: orgId.value,
      changeRoleRequest: {
        subjectUsername: member.user.username,
        newRole: toOrganizationRole(newRole),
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
    await removeMember.mutateAsync({
      organizationId: orgId.value,
      memberUsername: member.user.username,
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
    scope-type="organization"
    :members="members.members.value"
    :total-members="organization?.stats.members"
    :page-size="pageSize"
    :total-pages="members.totalPages.value"
    :loading="members.isLoading.value"
    :error="members.error.value"
    :can-manage-roles="canManageMembers"
    :my-role="organization?.role ?? undefined"
    :is-saving="isSaving"
    :invitation="canInvite ? { submit: handleInvitationSubmission } : undefined"
    @update-role="handleRoleUpdate"
    @remove-member="handleRemoveMember"
    @retry="members.refetch()"
  />
</template>
