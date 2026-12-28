<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import OtpVerification from "@/components/auth/otp/OtpVerification.vue";
import PasswordVerification from "@/components/auth/otp/PasswordVerification.vue";
import { useCurrentUser } from "@/composables/users/useCurrentUser";
import emitter from "@/plugins/emitter";
import { AuthMethod } from "@/types/auth";

const route = useRoute("/auth/otp/[otpId]");
const router = useRouter();

const otpId: string = route.params.otpId;
const passwordRequestId = ref<string>("");

const authMethod: AuthMethod | undefined =
  AuthMethod[(route.query.method?.toString() || "") as keyof typeof AuthMethod];

if (!otpId || !authMethod) {
  router.push({ name: "/" });
}

emitter.on("resetAuthProgress", () => {
  router.push({ name: "/auth/" });
});

const _updatePasswordRequestId = (requestId: string) => {
  passwordRequestId.value = requestId;
};

const { user } = useCurrentUser();
if (route.path.includes("auth") && user.value) {
  router.push({ name: "/" });
}
</script>

<template>
  <div v-if="authMethod" class="w-full h-lvh flex items-center justify-center">
    <PasswordVerification v-if="passwordRequestId" :request-id="passwordRequestId" :auth-method="authMethod"/>
    <OtpVerification v-else @password-required="_updatePasswordRequestId" :otp-id="otpId" :auth-method="authMethod"/>
  </div>
</template>
