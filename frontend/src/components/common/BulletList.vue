<script setup lang="ts">
import { Comment, h, useSlots } from "vue";

const slots = useSlots();

const Content = () => {
  const children = (slots.default?.() ?? [])
    .filter(node => node.type !== Comment);

  return children.map((child, index) => h(
    "li",
    { class: "flex min-w-0 max-w-full items-center gap-1.5" },
    index === 0 ? [child] : [h("span", { class: "shrink-0", "aria-hidden": "true" }, "•"), child],
  ));
};
</script>

<template>
  <ul class="flex flex-wrap gap-x-1.5 gap-y-1 text-muted">
    <Content />
  </ul>
</template>
