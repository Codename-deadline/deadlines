import type { useQueryCache } from "@pinia/colada";
import { computed, type MaybeRefOrGetter, toValue } from "vue";
import { type ThreadWithRoleModel, toThreadWithRole } from "@/api/adapters/thread";
import { toMember } from "@/api/adapters/user";
import {
  getGetThreadQueryOptions,
  getGetThreadsQueryKey,
  getGetUserThreadsQueryKey,
  getThreads,
  getUserThreads,
  useGetThread,
  useGetThreadAssignees,
  useGetThreads,
} from "@/api/generated/endpoints/threads/threads";
import type { ThreadResponseWithRole } from "@/api/generated/models";
import type { MemberPagination } from "@/composables/shared/useMemberPagination";
import { usePagedList } from "@/composables/shared/usePagedList";
import type { Pagination } from "@/composables/shared/useResponsivePagination";

export const userAssignedThreadsPrefix = getGetUserThreadsQueryKey({ page: 0 }).slice(0, -1);
export const organizationThreadsPrefix = (id: number) => getGetThreadsQueryKey(id, { page: 0 }).slice(0, -1);
export const threadPrefix = getGetThreadsQueryKey(0, { page: 0 }).slice(0, -2);
// "infinite" separates accumulated pages from generated single-page query data.
export const userAssignedThreadsKey = [...userAssignedThreadsPrefix, "infinite"] as const;
export const organizationThreadsKey = (id: number) => [...organizationThreadsPrefix(id), "infinite"] as const;

export function useUserAssignedThreads(enabled: MaybeRefOrGetter<boolean> = true) {
  return usePagedList<ThreadResponseWithRole, ThreadWithRoleModel>(() => ({
    key: userAssignedThreadsKey,
    enabled: toValue(enabled),
    fetchPage: (page, signal) => getUserThreads({ page }, { signal }),
    map: toThreadWithRole,
  }));
}

export function useOrganizationThreads(organizationId: MaybeRefOrGetter<number>) {
  return usePagedList<ThreadResponseWithRole, ThreadWithRoleModel>(() => {
    const id = toValue(organizationId);
    return {
      key: organizationThreadsKey(id),
      enabled: id > 0,
      requiresAuth: false,
      fetchPage: (page, signal) => getThreads(id, { page }, { signal }),
      map: toThreadWithRole,
    };
  });
}

export function useOrganizationThreadsPage(
  organizationId: MaybeRefOrGetter<number>,
  pagination: MaybeRefOrGetter<Pagination>,
) {
  const query = useGetThreads(organizationId, pagination, () => ({
    query: { enabled: toValue(organizationId) > 0 },
  }));

  return {
    ...query,
    items: computed(() => query.data.value?.data.map(toThreadWithRole) ?? []),
    totalPages: computed(() => query.data.value?.totalPages ?? 0),
  };
}

export function useThread(threadId: MaybeRefOrGetter<number>) {
  const query = useGetThread(threadId, () => ({
    query: { enabled: toValue(threadId) > 0 },
  }));
  return { ...query, thread: computed(() => (query.data.value ? toThreadWithRole(query.data.value) : undefined)) };
}

export async function resolveThread(threadId: number, cache: ReturnType<typeof useQueryCache>) {
  const entry = cache.ensure(getGetThreadQueryOptions(threadId, { query: { enabled: true } }));
  const state = await cache.refresh(entry);
  return state.data ? toThreadWithRole(state.data) : null;
}

export function useThreadAssignees(threadId: MaybeRefOrGetter<number>, pagination: MaybeRefOrGetter<MemberPagination>) {
  const query = useGetThreadAssignees(threadId, pagination, () => ({
    query: { enabled: toValue(threadId) > 0 },
  }));
  return {
    ...query,
    members: computed(() => query.data.value?.data.map(toMember) ?? []),
    totalPages: computed(() => query.data.value?.totalPages ?? 0),
  };
}
