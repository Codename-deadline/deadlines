<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { ScopeType } from "@/types/scope";

const props = defineProps<{
  title: string,
  entityId: number,
  scopeType: ScopeType
}>();


let routerLinkParams: RouteLocationRaw = {
  name: "organization-overview", params: { orgId: props.entityId }
}
switch (props.scopeType) {
  case "organization":
    routerLinkParams = {
      name: "organization-overview", params: { orgId: props.entityId }
    }
    break;
  case "thread":
    // TODO: Replace with an actual path
    routerLinkParams = { name: "/[...catchAll]" }
  break;
  case "event":
    routerLinkParams = {
      name: "/events/[evtId]", params: { evtId: props.entityId }
    }
    break;
}
</script>

<template>
  <router-link :to="routerLinkParams" @click.stop="">
    <h3 class="overflow-x-auto whitespace-nowrap underline">{{ title }}</h3>
  </router-link>
</template>
