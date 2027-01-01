import 'server-only'
import crypto from 'crypto'

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

export type TokenPayload = {
  id: number
  email: string
  role: string
  name: string
  iat: number
  exp: number
}

function base64UrlEncode(input: string | Buffer): string {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf-8')
  return buffer.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function base64UrlDecode(value: string): string {
  let base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  while (base64.length % 4 !== 0) base64 += '='
  return Buffer.from(base64, 'base64').toString('utf-8')
}

function sign(content: string, secret: string): Buffer {
  return crypto.createHmac('sha256', secret).update(content).digest()
}

/**
 * Issues an RFC 7519 HS256 token using only Node's crypto module.
 */
export function signToken(
  claims: { id: number; email: string; role: string; name: string },
  secret: string,
  expiresInSeconds = SESSION_TTL_SECONDS
): string {
  const issuedAt = Math.floor(Date.now() / 1000)
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = base64UrlEncode(
    JSON.stringify({ ...claims, iat: issuedAt, exp: issuedAt + expiresInSeconds })
  )
  const signature = base64UrlEncode(sign(`${header}.${payload}`, secret))
  return `${header}.${payload}.${signature}`
}

/**
 * Verifies signature (constant-time) and expiry. Returns null for anything invalid.
 */
export function verifyToken(token: string, secret: string): TokenPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [header, payload, signature] = parts

  const expected = sign(`${header}.${payload}`, secret)
  const provided = Buffer.from(signature.replace(/-/g, '+').replace(/_/g, '/'), 'base64')

  if (provided.length !== expected.length) return null
  if (!crypto.timingSafeEqual(provided, expected)) return null

  try {
    const headerJson = JSON.parse(base64UrlDecode(header))
    if (headerJson.alg !== 'HS256') return null

    const claims = JSON.parse(base64UrlDecode(payload)) as TokenPayload
    if (typeof claims.exp !== 'number' || claims.exp < Math.floor(Date.now() / 1000)) return null

    return claims
  } catch {
    return null
  }
}
