<script setup lang="ts">
import { useThemeVars } from "naive-ui";
import { computed, onUnmounted, watchEffect } from "vue";

const themeVars = useThemeVars();
const semanticVars = computed(() => ({
  "--app-color-surface": themeVars.value.cardColor,
  "--app-color-border": themeVars.value.borderColor,
  "--app-color-muted": themeVars.value.textColor3,
  "--app-color-accent": themeVars.value.primaryColor,
  "--app-color-accent-hover": themeVars.value.primaryColorHover,
  "--app-color-accent-active": themeVars.value.primaryColorPressed,
  "--app-color-on-accent": themeVars.value.baseColor,
  "--app-color-status-info": themeVars.value.infoColor,
  "--app-color-status-success": themeVars.value.successColor,
  "--app-color-status-error": themeVars.value.errorColor,
  "--app-button-color-hover": themeVars.value.buttonColor2Hover,
}));

// Naive UI teleports dialogs and popovers to the body, so semantic colors also
// need to be inherited outside the component tree.
const rootStyle = document.documentElement.style;
watchEffect(() => {
  for (const [name, value] of Object.entries(semanticVars.value)) {
    rootStyle.setProperty(name, value);
  }
});
onUnmounted(() => {
  for (const name of Object.keys(semanticVars.value)) rootStyle.removeProperty(name);
});
</script>

<template>
  <div class="contents">
    <slot />
  </div>
</template>
