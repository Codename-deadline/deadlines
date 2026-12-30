<script setup lang="ts">
import { Comment, h, useSlots } from "vue";

const slots = useSlots();

const Content = () => {
  const children = (slots.default?.() ?? [])
    .filter(node => node.type !== Comment);

  return children.flatMap((child, i) =>
    i === 0 ? [child] : [h("span", "•"), child]
  );
};
</script>

<template>
  <div class="flex gap-1.5 text-muted">
    <Content />
  </div>
</template>
