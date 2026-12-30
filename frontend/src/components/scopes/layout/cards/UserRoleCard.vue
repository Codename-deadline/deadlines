<script setup lang="ts">
import type { UserModel } from '@/api/adapters';
import RoleTag from '@/components/home/common/RoleTag.vue';
import UserAvatar from '@/components/home/common/UserAvatar.vue';

defineProps<{
  user: UserModel;
  role: string | null
}>();
</script>

<template>
  <div class="flex border border-border-default rounded-xl p-2 items-center justify-between gap-3">
    <UserAvatar :user="user" />
    <RoleTag scope-type="organization" :scope-role="role" />
  </div>
</template>
