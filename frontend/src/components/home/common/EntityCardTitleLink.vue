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
    routerLinkParams = { name: "thread-overview", params: { thrId: props.entityId } }
  break;
  case "event":
    routerLinkParams = {
      name: "event-overview", params: { evtId: props.entityId }
    }
    break;
}
</script>

<template>
  <h3 class="overflow-x-auto whitespace-nowrap underline shrink">
    <router-link :to="routerLinkParams" @click.stop="">{{ title }}</router-link>
  </h3>
</template>
