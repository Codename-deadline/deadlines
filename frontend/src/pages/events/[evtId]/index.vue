<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { computed, onUnmounted, ref, watch } from "vue";
import type { AttachmentModel } from "@/api/adapters/attachment";
import QueryError from "@/components/home/common/QueryError.vue";
import CreateEventAttachmentDialog from "@/components/scopes/event/CreateEventAttachmentDialog.vue";
import EventAttachmentsCard from "@/components/scopes/event/cards/EventAttachmentsCard.vue";
import EventDescriptionCard from "@/components/scopes/event/cards/EventDescriptionCard.vue";
import EventDetailsCard from "@/components/scopes/event/cards/EventDetailsCard.vue";
import EditEventAttachmentDialog from "@/components/scopes/event/EditEventAttachmentDialog.vue";
import { useAttachmentDownload, useAttachmentMutations, useEventAttachments } from "@/composables/events/useEventAttachments";
import { useEventMutations } from "@/composables/events/useEventMutations";
import { useEventAssignees } from "@/composables/events/useEvents";
import { useMemberPagination } from "@/composables/shared/useMemberPagination";
import { useRequestError } from "@/composables/shared/useRequestError";
import { EVENT_KEY } from "@/constants/providerKeys";
import { MINUTE_MS } from "@/constants/time";
import { useTokenStore } from "@/stores/TokenStore";
import { injectOrThrow } from "@/utils";

definePage({
  name: "event-overview",
});
const displayError = useRequestError();
const tokens = useTokenStore();

const event = injectOrThrow(EVENT_KEY);
const eventId = computed(() => event.value?.id ?? 0);
const { pagination, page: assigneePage, pageSize: assigneePageSize, clampPage } = useMemberPagination(eventId);
const assignees = useEventAssignees(eventId, pagination);
watch(assignees.data, (data) => {
  if (data) clampPage(data.totalPages);
}, { immediate: true });
const attachments = useEventAttachments(eventId);

const mutations = useEventMutations(() => event.value?.threadId ?? 0);
const handleEventStatusChange = async (currentStatus: boolean) => {
  if (!event.value || mutations.patch.isLoading.value) return;

  try {
    await mutations.patch.mutateAsync({ eventId: eventId.value, patchEventRequest: { isCompleted: !currentStatus } });
  } catch (error) {
    displayError(error);
  }
};

const isCreatingAttachment = ref<boolean>(false);
const attachmentToEditId = ref<number | null>(null);
const attachmentToEdit = computed(() => attachments.attachments.value.find((item) => item.id === attachmentToEditId.value));

const attachmentMutations = useAttachmentMutations(eventId);
const handleDeleteAttachment = async (attachment: AttachmentModel) => {
  if (attachmentMutations.remove.isLoading.value) return;

  try {
    await attachmentMutations.remove.mutateAsync({ attachmentId: attachment.id });
  } catch (error) {
    displayError(error);
  }
};

const download = useAttachmentDownload();
const lifetime = new AbortController();
onUnmounted(() => lifetime.abort());

const handleAttachmentFile = async (attachment: AttachmentModel, disposition: "attachment" | "inline") => {
  const signal = AbortSignal.any([tokens.sessionSignal(), lifetime.signal]);

  try {
    const blob = await download.mutateAsync({ attachmentId: attachment.id, disposition, signal });
    signal.throwIfAborted();

    const url = URL.createObjectURL(blob);
    if (disposition === "attachment") {
      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.filename;
      link.click();
      URL.revokeObjectURL(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), MINUTE_MS);
    }
  } catch (error) {
    displayError(error);
  }
};
</script>

<template>
  <section v-if="event" class="space-y-6 pb-20 landscape-mobile:pb-6">
    <QueryError :error="assignees.error.value" :loading="assignees.isLoading.value" @retry="assignees.refetch()" />
    <event-details-card
      @status-change="handleEventStatusChange"
      :event="event"
      :assignees="assignees.members.value"
      :assignee-page="assigneePage"
      :assignee-page-size="assigneePageSize"
      :assignee-total-pages="assignees.totalPages.value"
      @assignees-page-change="assigneePage = $event"
      :is-loading-assignees="assignees.isLoading.value"
      :is-loading-status-change="mutations.patch.isLoading.value"
    />
    <event-description-card :description="event.description ?? undefined"/>
    <QueryError :error="attachments.error.value" :loading="attachments.isLoading.value" @retry="attachments.refetch()" />
    <event-attachments-card
      :attachments="attachments.attachments.value"
      :loading="attachments.isLoading.value"
      :can-create-attachments="event.permissions.manageAttachments"
      @create="isCreatingAttachment = true"
      @edit="attachmentToEditId = $event.id"
      @download="handleAttachmentFile($event, 'attachment')"
      @preview="handleAttachmentFile($event, 'inline')"
      @delete="handleDeleteAttachment"
    />
  </section>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100 backdrop-blur-sm"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="event && (isCreatingAttachment || attachmentToEdit)"
      class="fixed inset-0 z-50 flex items-center justify-center"
    >
      <button
        type="button"
        class="absolute inset-0 bg-black/30 backdrop-blur-sm"
        @click="isCreatingAttachment = false; attachmentToEditId = null"
      />
      <create-event-attachment-dialog
        v-if="isCreatingAttachment && eventId"
        class="relative min-w-1/3! w-fit! h-fit! rounded-xl!"
        :evt-id="eventId"
        @close="isCreatingAttachment = false"
        @created="isCreatingAttachment = false"
      />
      <edit-event-attachment-dialog
        v-if="attachmentToEdit"
        class="relative min-w-1/3! w-fit! h-fit! rounded-xl!"
        :attachment="attachmentToEdit"
        @close="attachmentToEditId = null"
      />
    </div>
  </Transition>
</template>
