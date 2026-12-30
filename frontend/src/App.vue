<script setup lang="ts">
import {
    darkTheme,
    dateEnUS,
    dateRuRU,
    enUS,
    type GlobalThemeOverrides,
    lightTheme,
    NConfigProvider,
    NGlobalStyle,
    NMessageProvider,
    NNotificationProvider,
    ruRU,
    useOsTheme,
} from "naive-ui";
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { useCurrentUser } from "@/composables/users/useCurrentUser";
import CurrentScopeResolver from "./components/CurrentScopeResolver.vue";
import ThemeSemanticVars from "./components/ThemeSemanticVars.vue";
import { SEMI_PUBLIC_ROUTES } from "./constants/app";
import GlobalEventHandler from "./GlobalEventHandler.vue";
import { useLocalizationStore } from "./stores/LocalizationStore";
import { useTokenStore } from "./stores/TokenStore";
import { Language } from "./types/Language";

const { user } = useCurrentUser();
const tokenStore = useTokenStore();
const localizationStore = useLocalizationStore();
const { locale } = useI18n();

const osTheme = useOsTheme();
const isDark = computed(() => osTheme.value === "dark");
const theme = computed(() => (isDark.value ? darkTheme : null));
const themeOverrides = computed<GlobalThemeOverrides>(() => {
  const colors = (isDark.value ? darkTheme : lightTheme).common;
  return {
    common: {
      ...(isDark.value ? {} : { bodyColor: "#F4F8FD" }),
      primaryColor: colors?.infoColor,
      primaryColorHover: colors?.infoColorHover,
      primaryColorPressed: colors?.infoColorPressed,
      primaryColorSuppl: colors?.infoColorSuppl,
    },
    IconWrapper: {
      color: colors?.infoColorPressed,
    },
  };
});

const currentLocale = computed(() => (localizationStore.language === Language.RUSSIAN ? ruRU : enUS));
const currentDateLocale = computed(() => (localizationStore.language === Language.RUSSIAN ? dateRuRU : dateEnUS));
watch(
  () => localizationStore.language,
  (newLanguage: Language) => {
    const localeName = newLanguage.toLowerCase();
    locale.value = localeName;
    document.documentElement.lang = localeName;
  },
  { immediate: true },
);

const route = useRoute();
const router = useRouter();
const canShowRoute = computed(
  () => Boolean(tokenStore.accessToken || tokenStore.refreshToken)
    || route.path.startsWith("/auth")
    || SEMI_PUBLIC_ROUTES.includes(route.name),
);
watch(canShowRoute, (allowed) => {
  if (!allowed) router.replace({ name: "/auth/" });
}, { immediate: true });

if (route.path.includes("auth") && user.value) {
  router.push({ name: "/" });
}

</script>

<template>
  <n-config-provider
    :theme="theme"
    :theme-overrides="themeOverrides"
    :locale="currentLocale"
    :date-locale="currentDateLocale"
  >
    <n-global-style/>
    <theme-semantic-vars>
      <n-notification-provider :max="3">
        <n-message-provider>
          <CurrentScopeResolver v-if="canShowRoute" :key="tokenStore.sessionVersion" />
          <GlobalEventHandler />
        </n-message-provider>
      </n-notification-provider>
    </theme-semantic-vars>
  </n-config-provider>
</template>
