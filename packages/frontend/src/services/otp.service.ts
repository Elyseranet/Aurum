import { BaseService } from './base.service'
import type { IApiResponse, IAuthResponse, IOtpVerifyPayload, IOtpResendPayload } from '@shared/interfaces'

class OtpService extends BaseService {
  constructor() {
    super('/otp')
  }

  verify(payload: IOtpVerifyPayload) {
    return this.post<IApiResponse<IAuthResponse>>('/verify', payload)
  }

  resend(payload: IOtpResendPayload) {
    return this.post<IApiResponse<{ registrationToken: string; resendAt: string }>>('/resend', payload)
  }
}

export const otpService = new OtpService()
