import { defineStore } from 'pinia'
import type { OTP_CHANNEL } from '@shared/enums'

export const useOtpStore = defineStore('otp', {
  state: () => ({
    registrationToken: null as string | null,
    channel: null as OTP_CHANNEL | null,
    destination: null as string | null,
  }),

  actions: {
    setPending(registrationToken: string, channel: OTP_CHANNEL, destination: string) {
      this.registrationToken = registrationToken
      this.channel = channel
      this.destination = destination
    },

    clear() {
      this.registrationToken = null
      this.channel = null
      this.destination = null
    },
  },
})
