<script setup lang="ts">
import { Globe, Lock, UserLock } from "@vicons/fa";
import { useI18n } from "vue-i18n";
import type { OrganizationResponseWithRoleType } from '@/api/generated/models';

const { t } = useI18n();
defineProps<{
  visibility: OrganizationResponseWithRoleType
}>();
</script>

<template>
  <div class="flex items-center description">
    <icon class="mr-1">
      <Globe v-if="visibility === 'PUBLIC'" />
      <UserLock v-else-if="visibility === 'PERSONAL'" />
      <Lock v-else />
    </icon>
    {{ t(`scopes.organization.type.${visibility.toLowerCase()}`) }}
  </div>
</template>
