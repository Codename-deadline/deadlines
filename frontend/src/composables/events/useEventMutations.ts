import { useQueryCache } from "@pinia/colada";
import { type MaybeRefOrGetter, toValue } from "vue";
import {
  getGetEventQueryKey,
  useAddEventAssignee,
  useCreateEvent,
  useDeleteEvent,
  usePatchEvent,
  useRemoveEventAssignee,
} from "@/api/generated/endpoints/events/events";
import { getGetOrganizationMetadataQueryKey } from "@/api/generated/endpoints/organizations/organizations";
import { useChangeEventRole } from "@/api/generated/endpoints/roles/roles";
import { getGetThreadQueryKey } from "@/api/generated/endpoints/threads/threads";
import type { ThreadResponseWithRole } from "@/api/generated/models";
import { refreshOrganization } from "@/composables/organizations/organizationCache";
import { organizationsListPrefix } from "@/composables/organizations/useOrganizations";
import { refreshQueryEntries } from "@/composables/shared/queryCache";
import { threadPrefix, userAssignedThreadsPrefix } from "@/composables/threads/useThreads";
import { useCurrentScopeStore } from "@/stores/CurrentScopeStore";
import { clearEvent, eventAssigneesPrefix, refreshEventAttachmentAccess, removeEventRows } from "./eventCache";
import { organizationEventListsPrefix, threadEventsPrefix, userAssignedEventsPrefix } from "./useEvents";

type ParentContext = { threadId: number };

export function useEventMutations(threadId: MaybeRefOrGetter<number>) {
  const cache = useQueryCache();
  const scope = useCurrentScopeStore();
  const captureParent = (): ParentContext => ({ threadId: toValue(threadId) });

  const refreshLists = (id: number) =>
    Promise.all([
      refreshQueryEntries(cache, { key: userAssignedEventsPrefix }),
      refreshQueryEntries(cache, { key: organizationEventListsPrefix }),
      refreshQueryEntries(cache, { key: threadEventsPrefix(id) }),
    ]);

  const refreshParent = (id: number) =>
    Promise.all([
      refreshQueryEntries(cache, { key: getGetThreadQueryKey(id) }, "all"),
      refreshQueryEntries(cache, { key: userAssignedThreadsPrefix }),
      refreshQueryEntries(cache, { key: threadPrefix }),
    ]);

  const refreshOrganizationStats = (id: number) => {
    const thread = cache.getQueryData<ThreadResponseWithRole>(getGetThreadQueryKey(id));
    if (thread) return refreshOrganization(cache, thread.organizationId);

    return Promise.all([
      refreshQueryEntries(cache, { key: organizationsListPrefix }),
      refreshQueryEntries(cache, { key: getGetOrganizationMetadataQueryKey(0).slice(0, -1) }, "all"),
    ]);
  };

  const refreshEvent = (id: number, parent: number, assignees = false) =>
    Promise.all([
      refreshLists(parent),
      refreshQueryEntries(cache, { key: getGetEventQueryKey(id) }, "all"),
      ...(assignees
        ? [refreshQueryEntries(cache, { key: eventAssigneesPrefix(id) }), refreshEventAttachmentAccess(cache, id)]
        : []),
    ]);

  const create = useCreateEvent({
    mutation: {
      onSuccess: (_, { threadId }) =>
        Promise.all([refreshLists(threadId), refreshParent(threadId), refreshOrganizationStats(threadId)]),
    },
  });

  const patch = usePatchEvent<Error, ParentContext>({
    mutation: {
      onMutate: captureParent,
      onSuccess: (_, { eventId }, parent) =>
        Promise.all([refreshEvent(eventId, parent.threadId), refreshParent(parent.threadId)]),
    },
  });

  const addAssignee = useAddEventAssignee<Error, ParentContext>({
    mutation: {
      onMutate: captureParent,
      onSuccess: (_, { eventId }, parent) => refreshEvent(eventId, parent.threadId, true),
    },
  });

  const removeAssignee = useRemoveEventAssignee<Error, ParentContext>({
    mutation: {
      onMutate: captureParent,
      onSuccess: (_, { eventId }, parent) => refreshEvent(eventId, parent.threadId, true),
    },
  });

  const role = useChangeEventRole<Error, ParentContext>({
    mutation: {
      onMutate: captureParent,
      onSuccess: (_, { eventId }, parent) => refreshEvent(eventId, parent.threadId, true),
    },
  });

  const remove = useDeleteEvent<Error, ParentContext>({
    mutation: {
      onMutate: captureParent,
      onSuccess: (_, { eventId }, parent) => {
        removeEventRows(cache, (dto) => dto.id === eventId);
        clearEvent(cache, eventId);

        if (scope.eventId === eventId) scope.exitScope("event");

        return Promise.all([
          refreshLists(parent.threadId),
          refreshParent(parent.threadId),
          refreshOrganizationStats(parent.threadId),
        ]);
      },
    },
  });

  return { create, patch, remove, addAssignee, removeAssignee, role };
}
