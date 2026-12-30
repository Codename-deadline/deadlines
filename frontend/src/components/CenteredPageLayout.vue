<script setup lang="ts">
import GlobalFooter from './home/common/GlobalFooter.vue';
import GlobalHeader from './home/common/GlobalHeader.vue';
</script>

<template>
  <section class="landscape-mobile:grid landscape-mobile:grid-cols-[auto_minmax(0,1fr)_auto] landscape-mobile:h-dvh landscape-mobile:overflow-hidden">
    <global-header class="landscape-mobile:static!">
      <slot name="header"/>
    </global-header>
    <div class="
      min-w-0 mt-4 sm:mt-8 layout-dynamic-padding
      landscape-mobile:mt-0 landscape-mobile:py-2 landscape-mobile:min-h-0 landscape-mobile:overflow-y-auto
    ">
      <slot/>
    </div>
    <slot name="outside"/>
    <global-footer class="landscape-mobile:static!"/>
  </section>
</template>
