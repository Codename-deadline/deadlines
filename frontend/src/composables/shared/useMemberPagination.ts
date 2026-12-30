import type { MaybeRefOrGetter } from "vue";
import { type Pagination, useResponsivePagination } from "./useResponsivePagination";

export { DESKTOP_PAGE_SIZE, MOBILE_LANDSCAPE_PAGE_SIZE, MOBILE_PORTRAIT_PAGE_SIZE } from "./useResponsivePagination";

export type MemberPagination = Pagination;

export function useMemberPagination(entityId: MaybeRefOrGetter<number>) {
  return useResponsivePagination(entityId);
}
