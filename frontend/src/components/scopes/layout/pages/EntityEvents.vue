<script setup lang="ts">
import { Paperclip } from "@lucide/vue";
import { CalendarAlt } from "@vicons/fa";
import { Icon } from "@vicons/utils";
import type { DataTableColumns } from "naive-ui";
import { computed, h } from "vue";
import { useI18n } from "vue-i18n";
import { RouterLink } from "vue-router";
import type { EventModel } from "@/api/adapters/event";
import EntityTable from "@/components/home/common/EntityTable.vue";
import QueryError from "@/components/home/common/QueryError.vue";
import ScopeHierarchy from "@/components/home/common/ScopeHierarchy.vue";
import ShortLongTimeDisplay from "@/components/home/common/ShortLongTimeDisplay.vue";
import EventStateIcon from "@/components/home/events/EventStateIcon.vue";
import { useLocalizationStore } from "@/stores/LocalizationStore";
import { computeEventState } from "@/utils/state";

defineProps<{
  events: EventModel[];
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
const localizationStore = useLocalizationStore();

const columns = computed<DataTableColumns<EventModel>>(() => [
  {
    title: t("scopes.event.name"),
    key: "title",
    render: (event) => {
      const state = computeEventState(event);
      return h(RouterLink, {
        to: { name: "event-overview", params: { evtId: event.id } },
        class: "flex min-w-0 items-start gap-3 hover:underline",
      }, {
        default: () => [
          h(EventStateIcon, { state, size: 20, class: "mt-0.5" }),
          h("div", { class: "min-w-0" }, [
            h("div", { class: "flex min-w-0 items-center gap-2" }, [
              h("span", {
                class: ["min-w-0 wrap-anywhere text-base font-medium", state === "completed" && "description line-through"],
              }, event.title),
              event.stats.attachments > 0 ? h(Paperclip, { size: 16, class: "description shrink-0" }) : null,
            ]),
            h(ScopeHierarchy, { scopeId: event.id, class: "text-xs" }),
          ]),
        ],
      });
    },
  },
  {
    title: t("scopes.common.due"),
    key: "due",
    width: 160,
    render: (event) => h("div", {
      class: ["flex items-center gap-2", computeEventState(event) === "overdue" && "text-status-error/80 font-bold"],
    }, [
      h(Icon, { size: 16, class: "shrink-0" }, { default: () => h(CalendarAlt) }),
      h(ShortLongTimeDisplay, { time: event.due, timeZone: localizationStore.timeZone }),
    ]),
  },
]);
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4">
    <QueryError :error="error" :loading="loading" @retry="emit('retry')" />
    <EntityTable
      v-if="!error || events.length"
      :items="events"
      :columns="columns"
      :page="page"
      :total-pages="totalPages"
      :loading="loading"
      :scroll-x="480"
      @update:page="emit('update:page', $event)"
    />
  </div>
</template>
