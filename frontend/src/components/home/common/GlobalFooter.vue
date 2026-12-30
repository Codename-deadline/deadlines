<script setup lang="ts">
import { computed } from "vue";
import { type RouteMap, useRoute, useRouter } from "vue-router";
import NavBar from "@/components/home/common/NavBar.vue";
import { useCurrentScopeStore } from "@/stores/CurrentScopeStore";
import type { MainSection } from "@/types/navigation";

const route = useRoute();
const router = useRouter();
const currentScopeStore = useCurrentScopeStore();

const sectionRoutes = {
  organizations: "/",
  threads: "/threads/",
  events: "/events/",
  invitations: "/invitations/",
} as const satisfies Record<MainSection, keyof RouteMap>;

const defaultSection = computed<MainSection>(() => {
  switch (route.name) {
    case sectionRoutes.threads:
    case "thread-overview":
    case "thread-events":
    case "thread-people":
    case "thread-settings":
      return "threads";
    case sectionRoutes.events:
    case "event-overview":
    case "event-people":
    case "event-settings":
      return "events";
    case sectionRoutes.invitations:
      return "invitations";
    default:
      return "organizations";
  }
});

const redirectToSection = (section: MainSection) => {
  // Invalidate current context
  // As the general "section" button was pressed, therefore
  // removing an entity selection if it was present
  switch (section) {
    case "organizations":
    case "threads":
    case "events":
      currentScopeStore.$reset();
      break;
    default:
      break;
  }

  router.push({ name: sectionRoutes[section] });
};
</script>

<template>
  <div class="
    w-screen fixed bottom-0 z-40
    landscape-mobile:bottom-auto landscape-mobile:right-0 landscape-mobile:w-fit landscape-mobile:h-screen
  ">
    <nav-bar :default-section="defaultSection" @section-selected="redirectToSection"/>
  </div>
</template>
