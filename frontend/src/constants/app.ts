import type { RouteMap } from "vue-router";

export const APP_NAME = "Codename-d";
export const SEMI_PUBLIC_ROUTES: (keyof RouteMap)[] = [
  // Organizations
  "organization-overview",
  "organization-threads",
  "organization-events",
  "organization-people",

  // Threads
  "thread-overview",
  "thread-events",
  "thread-people",

  // Events
  "event-overview",
  "event-people",
];
