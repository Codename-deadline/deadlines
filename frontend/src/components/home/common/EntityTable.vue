<script setup lang="ts" generic="T extends { id: number }">
import { useMediaQuery } from "@vueuse/core";
import { type DataTableColumns, type DataTableProps, NDataTable, type PaginationProps } from "naive-ui";
import { computed, h } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{
  items: T[];
  columns: DataTableColumns<T>;
  /** Zero-based index of the page supplied in items. */
  page: number;
  totalPages: number;
  loading?: boolean;
  scrollX?: number;
}>();

const emit = defineEmits<{
  "update:page": [page: number];
}>();

const { t } = useI18n();
const rowKey = (item: T) => item.id;
const compactPagination = useMediaQuery("(max-width: 639px)");

const renderPageSummary = () => h(
  "span",
  { class: "text-sm text-muted", "aria-live": "polite" },
  props.loading && props.totalPages === 0
    ? t("state.loading")
    : t("pagination.page-of", { page: props.page + 1, total: props.totalPages }),
);

const pagination = computed<false | PaginationProps>(() => {
  if (!props.loading && props.totalPages === 0) return false;

  return {
    page: props.page + 1,
    pageCount: Math.max(props.totalPages, props.page + 1),
    disabled: props.loading,
    pageSlot: 5,
    simple: compactPagination.value,
    prefix: compactPagination.value ? undefined : renderPageSummary,
  };
});

const tableTheme: DataTableProps["themeOverrides"] = {
  paginationMargin: "0",
  peers: {
    Pagination: {
      itemBorderRadius: "8px",
      itemSizeMedium: "32px",
      itemMarginMedium: "0 0 0 4px",
    },
  },
};
</script>

<template>
  <section class="min-w-0 overflow-hidden rounded-xl border border-border-default bg-surface shadow-sm">
    <n-data-table
      :columns="columns"
      :data="items"
      :row-key="rowKey"
      :loading="loading"
      :scroll-x="scrollX"
      :bordered="false"
      :bottom-bordered="false"
      :pagination="pagination"
      :theme-overrides="tableTheme"
      class="entity-table"
      remote
      size="medium"
      @update:page="emit('update:page', $event - 1)"
    >
      <template #empty>
        <slot name="empty">
          <span class="text-muted">{{ t('scopes.common.nothing-here') }}</span>
        </slot>
      </template>
    </n-data-table>
  </section>
</template>

<style scoped>
.entity-table :deep(.n-data-table__pagination) {
  border-top: 1px solid var(--app-color-border);
  padding: 16px clamp(16px, 3vw, 24px);
}

.entity-table :deep(.n-pagination) {
  width: 100%;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  row-gap: 8px;
}

.entity-table :deep(.n-pagination-prefix) {
  margin-inline-end: auto;
}
</style>
