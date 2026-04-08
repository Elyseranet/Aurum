export default defineNuxtRouteMiddleware(() => {
  const otpStore = useOtpStore()
  if (!otpStore.registrationToken) {
    return navigateTo('/auth/register')
  }
})
