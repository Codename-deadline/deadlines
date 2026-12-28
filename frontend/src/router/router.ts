import { createRouter, createWebHistory } from "vue-router";
import { handleHotUpdate, routes } from "vue-router/auto-routes";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Import in `main.ts`
export default router;

if (import.meta.hot) {
  handleHotUpdate(router);
}
