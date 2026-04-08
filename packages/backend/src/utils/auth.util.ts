import { SignJWT, jwtVerify } from 'jose'

const getSecret = () => new TextEncoder().encode(process.env.JWT_SECRET || 'aurum_dev_secret_min_32_chars_long')

export interface IJwtPayload {
  sub: string
  email: string
}

export interface IOtpJwtPayload {
  sub: string
  purpose: 'otp'
}

export async function signAuthToken(payload: IJwtPayload): Promise<string> {
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d'
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret())
}

export async function verifyAuthToken(token: string): Promise<IJwtPayload> {
  const { payload } = await jwtVerify(token, getSecret())
  return payload as unknown as IJwtPayload
}

export async function signOtpToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId, purpose: 'otp' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(getSecret())
}

export async function verifyOtpToken(token: string): Promise<IOtpJwtPayload> {
  const { payload } = await jwtVerify(token, getSecret())
  if (payload['purpose'] !== 'otp') throw new Error('Invalid token purpose')
  return payload as unknown as IOtpJwtPayload
}

export function generateOtpCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  return `${local[0]}${'*'.repeat(Math.min(local.length - 1, 4))}@${domain}`
}

export function maskPhone(phone: string): string {
  return phone.slice(0, -4).replace(/\d/g, '*') + phone.slice(-4)
}

export function isSuccess(statusCode: number): boolean {
  return statusCode >= 200 && statusCode < 300
}

export function statusText(statusCode: number): string {
  const texts: Record<number, string> = {
    200: 'OK',
    201: 'Created',
    204: 'No Content',
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
  }
  return texts[statusCode] || 'Unknown'
}
