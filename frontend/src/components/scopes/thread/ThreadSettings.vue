<script setup lang="ts">
import { type FormInst, NButton, NForm, NFormItem, NInput, NPopconfirm, useMessage } from "naive-ui";
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import type { ThreadWithRoleModel } from "@/api/adapters/thread";
import CardWithHeader from "@/components/common/CardWithHeader.vue";
import { useEntityEdit } from "@/composables/shared/useEntityEdit";
import { useRequestError } from "@/composables/shared/useRequestError";
import { useThreadMutations } from "@/composables/threads/useThreadMutations";
import { tEntityActionConfirmationByScope, tEntityToastActionByScope } from "@/locales/utils";
import { parsePositiveRouteId } from "@/utils/route";

const props = defineProps<{ entity: ThreadWithRoleModel }>();
const { t } = useI18n();
const message = useMessage();
const router = useRouter();
const displayError = useRequestError();
const mutations = useThreadMutations(() => props.entity.organizationId);
const patchFormRef = ref<FormInst | null>(null);

const { patchFormModel, patchFormRules, handlePatch } = useEntityEdit({
  entityName: () => t("scopes.thread.name"),
  formRef: patchFormRef,
  initialFormModel: {
    title: props.entity.title,
    description: props.entity.description ?? ""
  },
  isLoading: mutations.patch.isLoading,
  patch: (model) => mutations.patch.mutateAsync({ threadId: props.entity.id, patchThreadRequest: model }),
});

const handleDelete = async () => {
  if (!props.entity.permissions.delete || mutations.remove.isLoading.value) return;
  const { id, organizationId } = props.entity;
  try {
    await mutations.remove.mutateAsync({ threadId: id });
    message.success(tEntityToastActionByScope(t, "thread", "deleted"));

    const { params } = router.currentRoute.value;
    if ("thrId" in params && parsePositiveRouteId(params.thrId) === id) {
      await router.replace({ name: "organization-threads", params: { orgId: organizationId } });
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
            {{ tEntityActionConfirmationByScope(t, "thread", "delete") }}
          </n-popconfirm>
        </div>
      </CardWithHeader>
    </div>
  </div>
</template>
