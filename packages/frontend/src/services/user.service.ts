import { BaseService } from './base.service'
import type { IApiResponse, IUser } from '@shared/interfaces'

interface IUpdateProfilePayload {
  firstName: string
  lastName: string
  phone?: string
}

interface IChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

class UserService extends BaseService {
  constructor() {
    super('/users')
  }

  updateProfile(payload: IUpdateProfilePayload) {
    return this.patch<IApiResponse<IUser>>('/me', payload)
  }

  changePassword(payload: IChangePasswordPayload) {
    return this.put<IApiResponse<null>>('/me/password', payload)
  }
}

export const userService = new UserService()
