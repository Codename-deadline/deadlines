<script setup lang="ts">
import GlobalFooter from './home/common/GlobalFooter.vue';
import GlobalHeader from './home/common/GlobalHeader.vue';
</script>

<template>
  <section class="landscape-mobile:flex landscape-mobile:justify-center">
    <global-header class="mt">
      <slot name="header"/>
    </global-header>
    <div class="
      mt-4 sm:mt-8 layout-dynamic-padding
      landscape-mobile:w-8/10
    ">
      <slot/>
    </div>
    <slot name="outside"/>
    <global-footer/>
  </section>
</template>
