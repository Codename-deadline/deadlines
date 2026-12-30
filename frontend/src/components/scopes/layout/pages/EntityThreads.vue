<script setup lang="ts">
import { ListTodo } from "@lucide/vue";
import { type DataTableColumns, NProgress } from "naive-ui";
import { computed, h } from "vue";
import { useI18n } from "vue-i18n";
import { RouterLink } from "vue-router";
import type { ThreadWithRoleModel } from "@/api/adapters/thread";
import EntityTable from "@/components/home/common/EntityTable.vue";
import QueryError from "@/components/home/common/QueryError.vue";
import ScopeHierarchy from "@/components/home/common/ScopeHierarchy.vue";

defineProps<{
  threads: ThreadWithRoleModel[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: unknown;
}>();

const emit = defineEmits<{
  "update:page": [page: number];
  retry: [];
}>();

const { t } = useI18n();

const columns = computed<DataTableColumns<ThreadWithRoleModel>>(() => [
  {
    title: t("scopes.thread.name"),
    key: "title",
    render: (thread) => h(RouterLink, {
      to: { name: "thread-overview", params: { thrId: thread.id } },
      class: "flex min-w-0 items-start gap-3 hover:underline",
    }, {
      default: () => [
        h(ListTodo, { size: 20, class: "mt-0.5 shrink-0 text-muted" }),
        h("div", { class: "min-w-0" }, [
          h("div", { class: "wrap-anywhere text-base font-medium" }, thread.title),
          h(ScopeHierarchy, { scopeId: thread.id, class: "text-xs" }),
        ]),
      ],
    }),
  },
  {
    title: t("scopes.thread.completion"),
    key: "completion",
    width: 180,
    render: (thread) => {
      const { completedEvents, events } = thread.stats;
      const percentage = events === 0 ? 0 : Math.round((completedEvents / events) * 100);

      return h("div", { class: "flex flex-col gap-1" }, [
        h("span", { class: "text-xs text-muted" }, t("scopes.thread.x-of-total-events-done", {
          done: completedEvents,
          total: events,
        })),
        h(NProgress, { type: "line", percentage, showIndicator: false, height: 6 }),
      ]);
    },
  }
]);
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4">
    <QueryError :error="error" :loading="loading" @retry="emit('retry')" />
    <EntityTable
      v-if="!error || threads.length"
      :items="threads"
      :columns="columns"
      :page="page"
      :total-pages="totalPages"
      :loading="loading"
      :scroll-x="650"
      @update:page="emit('update:page', $event)"
    />
  </div>
</template>
