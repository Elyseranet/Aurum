import { BaseService } from './base.service'
import type { IApiResponse, IAuthResponse, ILoginPayload, IRegisterPayload, IRegistrationPendingResponse } from '@shared/interfaces'

class AuthService extends BaseService {
  constructor() {
    super('/auth')
  }

  login(payload: ILoginPayload) {
    return this.post<IApiResponse<IAuthResponse>>('/login', payload)
  }

  register(payload: IRegisterPayload) {
    return this.post<IApiResponse<IRegistrationPendingResponse>>('/register', payload)
  }

  logout() {
    return this.post<IApiResponse<null>>('/logout')
  }

  me() {
    return this.get<IApiResponse<IAuthResponse['user']>>('/me')
  }
}

export const authService = new AuthService()
