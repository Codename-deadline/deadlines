<script setup lang="ts">
import { type FormInst, NButton, NForm, NFormItem, NInput, NPopconfirm, NSwitch, useMessage } from "naive-ui";
import { Temporal } from "temporal-polyfill";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { type EventModel, toPatchEventRequest } from "@/api/adapters/event";
import CardWithHeader from "@/components/common/CardWithHeader.vue";
import EventDatePicker from "@/components/home/events/EventDatePicker.vue";
import { useEventMutations } from "@/composables/events/useEventMutations";
import { useEntityEdit } from "@/composables/shared/useEntityEdit";
import { useRequestError } from "@/composables/shared/useRequestError";
import { MIN_EVENT_DURATION } from "@/constants/forms";
import { EVENT_PRESENTATIONS } from "@/domain/events";
import { tEntityActionConfirmation, tEntityToastAction, tFormError } from "@/locales/utils";
import { useLocalizationStore } from "@/stores/LocalizationStore";
import { parsePositiveRouteId } from "@/utils/route";

const props = defineProps<{ entity: EventModel }>();
const { t } = useI18n();
const message = useMessage();
const router = useRouter();
const displayError = useRequestError();
const localizationStore = useLocalizationStore();

const presentation = computed(() => EVENT_PRESENTATIONS[props.entity.kind]);
const entityName = computed(() => t(presentation.value.nameKey));
const mutations = useEventMutations(() => props.entity.threadId);

const patchFormRef = ref<FormInst | null>(null);
const { patchFormModel, patchFormRules, handlePatch } = useEntityEdit({
  entityName,
  formRef: patchFormRef,
  initialFormModel: {
    title: props.entity.title,
    description: props.entity.description ?? "",
    due: props.entity.due as number | null,
    isCompleted: props.entity.isCompleted,
  },
  extraFormRules: {
    due: [
      { required: true, type: "number", renderMessage: () => tFormError(t, "due-date"), trigger: ["input", "blur"] },
      {
        validator: (_, value: number | null) => value === props.entity.due || (value !== null && value >= Temporal.Now.instant().add(MIN_EVENT_DURATION).epochMilliseconds),
        renderMessage: () => t("scopes.event.date-picker.minimum", { minutes: MIN_EVENT_DURATION.minutes }),
        trigger: ["change", "blur"],
      },
    ],
    isCompleted: [{ required: true, type: "boolean", renderMessage: () => tFormError(t, "is-completed"), trigger: ["input", "blur"] }],
  },
  isLoading: mutations.patch.isLoading,
  patch: (model) => mutations.patch.mutateAsync({
    eventId: props.entity.id,
    patchEventRequest: toPatchEventRequest({
      ...model,
      isCompleted: presentation.value.completionPatch(model.isCompleted),
      due: model.due === props.entity.due ? undefined : model.due,
    }),
  }),
});

const handleDelete = async () => {
  if (!props.entity.permissions.delete || mutations.remove.isLoading.value) return;
  const { id, threadId } = props.entity;
  const name = entityName.value;
  try {
    await mutations.remove.mutateAsync({ eventId: id });
    message.success(tEntityToastAction(t, name, "deleted"));

    const { params } = router.currentRoute.value;
    if ("evtId" in params && parsePositiveRouteId(params.evtId) === id) {
      await router.replace({ name: "thread-events", params: { thrId: threadId } });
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
          <n-form-item :label="t(presentation.dateLabelKey)" path="due">
            <EventDatePicker
              v-model:value="patchFormModel.due"
              :disabled="!entity.permissions.update"
              :time-zone="localizationStore.timeZone"
            />
          </n-form-item>
          <n-form-item
            v-if="presentation.supportsCompletion"
            :label="t('scopes.common.form-labels.is-completed')"
            path="isCompleted"
          >
            <n-switch
              v-model:value="patchFormModel.isCompleted"
              :disabled="!entity.permissions.update"
              size="large"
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
            {{ tEntityActionConfirmation(t, entityName, 'delete') }}
          </n-popconfirm>
        </div>
      </CardWithHeader>
    </div>
  </div>
</template>
