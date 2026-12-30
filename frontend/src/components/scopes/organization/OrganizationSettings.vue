<script setup lang="ts">
import { type FormInst, NButton, NForm, NFormItem, NInput, NModal, NPopconfirm, useMessage } from "naive-ui";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import type { OrganizationModel } from "@/api/adapters/organization";
import CardWithHeader from "@/components/common/CardWithHeader.vue";
import ChangeOrganizationVisibilityDialog from "@/components/home/organizations/ChangeOrganizationVisibilityDialog.vue";
import TransferOrganizationOwnershipDialog from "@/components/home/organizations/TransferOrganizationOwnershipDialog.vue";
import { useOrganizationMutations } from "@/composables/organizations/useOrganizationMutations";
import { useEntityEdit } from "@/composables/shared/useEntityEdit";
import { useRequestError } from "@/composables/shared/useRequestError";
import { ORG_OWNER_ROLE } from "@/constants/roles";
import { tEntityActionConfirmationByScope, tEntityToastActionByScope } from "@/locales/utils";
import { parsePositiveRouteId } from "@/utils/route";

const props = defineProps<{ entity: OrganizationModel }>();
const { t } = useI18n();
const message = useMessage();
const router = useRouter();
const displayError = useRequestError();
const mutations = useOrganizationMutations();
const patchFormRef = ref<FormInst | null>(null);

const showVisibilityDialog = ref(false);
const showOwnershipDialog = ref(false);

const isOrganizationPersonal = computed(() => props.entity.type === "PERSONAL");

const { patchFormModel, patchFormRules, handlePatch } = useEntityEdit({
  entityName: () => t("scopes.organization.name"),
  formRef: patchFormRef,
  initialFormModel: {
    title: props.entity.title,
    description: props.entity.description ?? ""
  },
  isLoading: mutations.patch.isLoading,
  patch: (model) => mutations.patch.mutateAsync({ organizationId: props.entity.id, patchOrganizationRequest: model }),
});

const handleDelete = async () => {
  if (!props.entity.permissions.delete || mutations.remove.isLoading.value) return;
  const organizationId = props.entity.id;
  try {
    await mutations.remove.mutateAsync({ organizationId });

    message.success(tEntityToastActionByScope(t, "organization", "deleted"));

    const { params, query } = router.currentRoute.value;
    if (("orgId" in params && parsePositiveRouteId(params.orgId) === organizationId)
      || parsePositiveRouteId(query.orgId) === organizationId) {
      await router.replace({ name: "/" });
    }
  } catch (error) {
    displayError(error);
  }
};
</script>

<template>
  <div class="flex min-w-0 flex-col gap-6">
    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <CardWithHeader :title="t('scopes.common.form-sections.details')" class="min-w-0">
        <n-form ref="patchFormRef" :model="patchFormModel" :rules="patchFormRules">
          <n-form-item :label="t('scopes.common.form-labels.title')" path="title">
            <n-input
              v-model:value="patchFormModel.title"
              :disabled="!entity.permissions.update"
              class="rounded-lg!"
            />
          </n-form-item>
          <n-form-item :label="t('scopes.common.form-labels.description')" path="description">
            <n-input
              v-model:value="patchFormModel.description"
              :disabled="!entity.permissions.update"
              class="rounded-lg!"
              type="textarea"
            />
          </n-form-item>
          <div class="flex justify-end">
            <n-button
              :disabled="!entity.permissions.update"
              :loading="mutations.patch.isLoading.value"
              @click="handlePatch"
              class="rounded-lg!"
              type="info"
            >
              {{ t("actions.save") }}
            </n-button>
          </div>
        </n-form>
      </CardWithHeader>

      <CardWithHeader :title="t('actions.header')" class="min-w-0">
        <div class="flex flex-col gap-3">
          <n-button
            v-if="entity.permissions.update"
            @click="showVisibilityDialog = true"
            class="rounded-lg!"
          >
            {{ t("scopes.organization.visibility.action") }}
          </n-button>
          <n-button
            v-if="!isOrganizationPersonal && entity.role === ORG_OWNER_ROLE"
            @click="showOwnershipDialog = true"
            class="rounded-lg!"
            type="error"
            ghost
          >
            {{ t("actions.transfer-org-ownership") }}
          </n-button>
          <n-popconfirm
            :disabled="!entity.permissions.delete"
            @positive-click="handleDelete"
            class="rounded-lg!"
          >
            <template #trigger>
              <n-button
                :disabled="!entity.permissions.delete"
                :loading="mutations.remove.isLoading.value"
                class="rounded-lg!"
                type="error"
              >
                {{ t("actions.delete") }}
              </n-button>
            </template>
            {{ tEntityActionConfirmationByScope(t, "organization", "delete") }}
          </n-popconfirm>
        </div>
      </CardWithHeader>
    </div>

    <n-modal v-model:show="showVisibilityDialog" v-if="entity.permissions.update">
      <ChangeOrganizationVisibilityDialog
        class="w-11/12! max-w-lg rounded-xl!"
        role="dialog"
        aria-modal="true"
        :aria-label="t('scopes.organization.visibility.title')"
        :entity="entity"
        @cancel="showVisibilityDialog = false"
        @changed="showVisibilityDialog = false"
      />
    </n-modal>
    <n-modal v-model:show="showOwnershipDialog" v-if="!isOrganizationPersonal && entity.role === ORG_OWNER_ROLE">
      <TransferOrganizationOwnershipDialog
        class="w-11/12! max-w-lg rounded-xl!"
        role="dialog"
        aria-modal="true"
        :aria-label="t('scopes.organization.ownership.title')"
        :entity="entity"
        @cancel="showOwnershipDialog = false"
        @transferred="showOwnershipDialog = false"
      />
    </n-modal>
  </div>
</template>
