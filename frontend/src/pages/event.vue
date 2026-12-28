<script setup lang="ts">
// biome-ignore lint/style/useVueMultiWordComponentNames: Vue router naming convention.
import { parsePositiveRouteId } from "@/utils/route";

// LEGACY: Redirects are kept for backward compatibility with older links sent by bots
definePage({
  alias: "/deadline",
  redirect: (to) => {
    const { evtId, ddlId, ...query } = to.query;
    const eventId = parsePositiveRouteId(evtId ?? ddlId);

    if (eventId === null) {
      return { name: "/events/", query, hash: to.hash };
    }

    return {
      name: "/events/[evtId]",
      params: { evtId: eventId },
      query,
      hash: to.hash,
    };
  },
});
</script>

<!-- biome-ignore lint/correctness/useVueValidTemplateRoot: Page is not meant to be rendered -->
<template></template>
