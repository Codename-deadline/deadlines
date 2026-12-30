<script setup lang="ts">
import { type FormInst, type FormRules, NForm, NFormItem, NModal } from "naive-ui";
import { computed, provide, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { MemberModel } from "@/api/adapters/user";
import type { UserScopeResponseRole as AnyRole } from "@/api/generated/models";
import CardWithHeader from "@/components/common/CardWithHeader.vue";
import MemberManager from "@/components/home/common/dialogs/members/MemberManager.vue";
import UserInvitationInput from "@/components/home/common/forms/UserInvitationInput.vue";
import QueryError from "@/components/home/common/QueryError.vue";
import SectionHeader from "@/components/home/common/SectionHeader.vue";
import { useRequestError } from "@/composables/shared/useRequestError";
import { PAGE_SIZE_KEY, SCOPE_TYPE_KEY } from "@/constants/providerKeys";
import { tFormError } from "@/locales/utils";
import type { ScopeType } from "@/types/scope";
import { normalizeUsername } from "@/utils/validation";
import CustomBadge from "../CustomBadge.vue";

type Invitation = {
  submit: (username: string, role: AnyRole) => Promise<unknown>;
  /** Thread and event assignments search within the parent organization. */
  organizationId?: number;
};

const props = defineProps<{
  scopeType: ScopeType;
  members: MemberModel[];
  totalMembers: number | undefined;
  page: number;
  pageSize: number;
  totalPages: number;
  loading: boolean;
  error: unknown;
  canManageRoles: boolean;
  myRole?: AnyRole;
  isSaving?: boolean;
  invitation?: Invitation;
}>();

const emit = defineEmits<{
  "update:page": [page: number];
  updateRole: [member: MemberModel, role: AnyRole];
  removeMember: [member: MemberModel];
  retry: [];
}>();

provide(PAGE_SIZE_KEY, computed(() => props.pageSize));
provide(SCOPE_TYPE_KEY, props.scopeType);

const { t } = useI18n();
const displayError = useRequestError();
// TODO: Move to metadata
const defaultRoles: Record<ScopeType, AnyRole> = {
  organization: "ORG_MEMBER",
  thread: "THR_ASSIGNEE",
  event: "EVT_ASSIGNEE",
};

const showInvitationDialog = ref(false);
const invitationFormRef = ref<FormInst | null>(null);
const invitationFormModel = ref({ username: "", role: defaultRoles[props.scopeType] });
const invitationFormRules: FormRules = {
  username: [{
    validator: (_, value: string) => Boolean(normalizeUsername(value.trim())),
    renderMessage: () => tFormError(t, "username"),
    trigger: ["input", "blur"],
  }],
};
const isSubmitting = ref<boolean>(false);
const availableInvitation = computed(() => {
  const invitation = props.invitation;
  if (!invitation || (props.scopeType !== "organization" && (invitation.organizationId ?? 0) <= 0)) return undefined;
  return invitation;
});

const handleInvitationSubmission = async () => {
  if (isSubmitting.value || !availableInvitation.value || !invitationFormRef.value) return;

  isSubmitting.value = true;
  try {
    const valid = await invitationFormRef.value.validate().then(() => true, () => false);
    const invitation = availableInvitation.value;
    if (!valid || !invitation) return;

    await invitation.submit(normalizeUsername(invitationFormModel.value.username.trim()), invitationFormModel.value.role);
    showInvitationDialog.value = false;
  } catch (error) {
    displayError(error);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4 pb-20 landscape-mobile:pb-6">
    <SectionHeader
      :title="t('navigation.buttons.people')"
      hide-description
      :button-label="availableInvitation ? t('actions.create') : undefined"
      @action="showInvitationDialog = true;"
    />
    <slot name="before-list" />
    <n-modal
      v-if="availableInvitation"
      v-model:show="showInvitationDialog"
      preset="card"
      :title="t('scopes.common.form-sections.invitations')"
      :closable="!isSubmitting"
      :mask-closable="!isSubmitting"
      :close-on-esc="!isSubmitting"
      class="w-11/12! max-w-xl rounded-xl!"
    >
      <n-form ref="invitationFormRef" :model="invitationFormModel" :rules="invitationFormRules">
        <n-form-item :label="t('scopes.common.form-labels.username')" path="username">
          <UserInvitationInput
            v-model:username="invitationFormModel.username"
            v-model:role="invitationFormModel.role"
            :organization-id="scopeType === 'organization' ? undefined : availableInvitation.organizationId"
            :show-invitation-button="true"
            :is-loading="isSubmitting"
            @click="handleInvitationSubmission"
          />
        </n-form-item>
      </n-form>
    </n-modal>
    <QueryError :error="error" :loading="loading" @retry="emit('retry')" />
    <CardWithHeader :title="t('navigation.buttons.people')" v-if="!error || members.length" class="card min-w-0">
      <template #header-right>
        <CustomBadge :value="totalMembers" :show-zero="true"/>
      </template>
      <div class="overflow-x-auto">
        <MemberManager
          :members="members"
          :page="page"
          :total-pages="totalPages"
          :is-loading-members="loading && members.length === 0"
          :is-saving="isSaving"
          :can-manage-roles="canManageRoles"
          :my-role="myRole"
          :reserve-page-height="false"
          @page-change="emit('update:page', $event)"
          @update-role="(member, role) => emit('updateRole', member, role)"
          @remove-member="emit('removeMember', $event)"
        />
      </div>
    </CardWithHeader>
  </div>
</template>
