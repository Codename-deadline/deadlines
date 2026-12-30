<script setup lang="ts" generic="T extends {id: number}">
import { useMediaQuery, useWindowSize } from "@vueuse/core";
import type { Component } from "vue";
import { computed, onUnmounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import CenteredPageLayout from "@/components/CenteredPageLayout.vue";
import { useInfiniteVirtualList } from "@/composables/shared/useInfiniteVirtualList";
import { CARD_HEIGHT_PIXELS, PRELOAD_DISTANCE_PIXELS } from "@/constants/virtualList";
import { tEntitiesNotFound } from "@/locales/utils";
import emitter from "@/plugins/emitter";
import type { ScopeType } from "@/types/scope";
import QueryError from "./QueryError.vue";
import SectionHeader from "./SectionHeader.vue";
import SkeletonGrid from "./SkeletonGrid.vue";

const emit = defineEmits<{
  cardClicked: [entity: T]
}>();

const props = withDefaults(
  defineProps<{
    entityCardComponent: Component;
    editDialogComponent?: Component;
    createDialogComponent?: Component;
    items: T[];
    loading: boolean;
    error: unknown;
    hasMore: boolean;
    loadMore: () => Promise<unknown>;
    retry: () => Promise<unknown>;
    scopeType: ScopeType;
    showCreateButton?: boolean;
    itemHeight?: number;
    distance?: number;
  }>(),
  {
    showCreateButton: true,
    itemHeight: CARD_HEIGHT_PIXELS,
    distance: PRELOAD_DISTANCE_PIXELS,
  },
);
const { t } = useI18n();
const { width } = useWindowSize();
const isLandscapeMobile = useMediaQuery("(orientation: landscape) and (height < 40rem) and (width < 64rem)");
// These values are linked to the CSS below
// grid grid-cols-1... needs to be adjusted on change
const itemsPerRow = computed<number>(() => {
  if (isLandscapeMobile.value) return 1;
  if (width.value >= 1280) return 3;
  if (width.value >= 640) return 2;
  return 1;
});
const cardHeight = computed<number>(() => {
  switch (props.scopeType) {
    case "organization": return 209;
    case "thread": return 201;
    case "event": return 151;
  }
});

const editingId = ref<number | null>(null);
const objectToEdit = computed(() => props.editDialogComponent
  ? props.items.find((item) => item.id === editingId.value) ?? null
  : null);
const isCreatingEntity = ref<boolean>(false);
const isDialogOpen = computed(() => objectToEdit.value !== null || isCreatingEntity.value)

// ========================================
// Dialog handling
// ========================================
const openCreate = () => { isCreatingEntity.value = true; };
const closeCreate = () => { isCreatingEntity.value = false; };
const closeEdit = () => { editingId.value = null; };
const closeAllDialogs = () => { closeEdit(); closeCreate(); };

emitter.on("closeCreateEntityDialog", closeCreate);
emitter.on("closeEditEntityDialog", closeEdit);
onUnmounted(() => {
  emitter.off("closeCreateEntityDialog", closeCreate);
  emitter.off("closeEditEntityDialog", closeEdit);
});

const { containerProps, wrapperProps, virtualItems } = useInfiniteVirtualList(() => props.items, {
  itemsPerRow,
  itemHeight: props.itemHeight,
  distance: props.distance,
  loading: () => props.loading,
  hasMore: () => props.hasMore,
  error: () => props.error,
  loadMore: () => props.loadMore(),
});
const showSkeleton = computed(() => props.loading && props.items.length === 0);
</script>

<template>
  <centered-page-layout>
    <div class="
      landscape-mobile:flex landscape-mobile:h-full landscape-mobile:min-h-0 landscape-mobile:flex-col
    ">
      <section-header
        :title="t(`scopes.${scopeType}.header`)"
        :description="t(`scopes.${scopeType}.description`)"
        :button-label="showCreateButton ? t('actions.create') : undefined"
        @action="openCreate"
        class="shrink-0"
      />
      <div class="
        mt-6 grid
        landscape-mobile:mt-3 landscape-mobile:flex-1 landscape-mobile:min-h-0 landscape-mobile:grid-rows-[minmax(0,1fr)] landscape-mobile:overflow-hidden
      ">
        <div v-bind="containerProps" class="overflow-y-auto h-full pb-14 col-start-1 row-start-1 landscape-mobile:pb-0">
          <div v-bind="wrapperProps" class="space-y-4">
            <div
              class="
                grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4
                landscape-mobile:grid-cols-1
              "
              v-for="row in virtualItems"
              :key="row.index"
            >
              <component
                role="button"
                :is="props.entityCardComponent"
                @click="emit('cardClicked', item)"
                @edit="editingId = item.id"
                v-for="item in row.data"
                :key="item.id"
                :entity="item"
              />
            </div>
          </div>
          <QueryError :error="error" :loading="loading" @retry="retry" />
          <p v-if="loading && items.length" class="py-3 text-center text-muted">{{ t('state.loading') }}</p>
          <div
            v-if="!showSkeleton && !error && items.length === 0"
            class="w-full flex flex-col justify-center items-center description py-10"
          >
            {{ tEntitiesNotFound(t, `scopes.${scopeType}.header`) }}
          </div>
        </div>
        <SkeletonGrid
          :show="showSkeleton"
          :count="itemsPerRow * 3"
          :card-height="cardHeight"
          grid-class="
            grid-cols-1 sm:grid-cols-2 xl:grid-cols-3
            landscape-mobile:grid-cols-1
          "
        />
      </div>
    </div>
    <template #outside>
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100 backdrop-blur-sm"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isDialogOpen"
          class="fixed inset-0 z-50 flex items-center justify-center"
        >
          <button
            type="button"
            class="absolute inset-0 bg-black/30 backdrop-blur-sm"
            @click="closeAllDialogs"
          />


          <component
            :is="props.editDialogComponent"
            v-if="objectToEdit && props.editDialogComponent"
            class="relative min-w-1/3! w-fit! h-fit! rounded-xl!"
            :entity="objectToEdit"
            :key="objectToEdit.id"
          />
          <component
            :is="props.createDialogComponent"
            v-if="isCreatingEntity && props.createDialogComponent"
            class="relative min-w-1/3! w-fit! h-fit! rounded-xl!"
          />
        </div>
      </Transition>
    </template>
  </centered-page-layout>
</template>
