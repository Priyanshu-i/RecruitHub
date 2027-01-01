import 'server-only'
import crypto from 'crypto'

const KEY_LENGTH = 64

/**
 * Hashes a password with Node's native scrypt and a fresh random salt.
 * Stored format: `salt:derivedKey` (both hex).
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH)
  return `${salt}:${derivedKey.toString('hex')}`
}

/**
 * Constant-time verification of a password against a stored `salt:hash` string.
 */
export function comparePassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false

  const [salt, key] = storedHash.split(':')
  if (!salt || !key) return false

  const keyBuffer = Buffer.from(key, 'hex')
  const derivedKeyBuffer = crypto.scryptSync(password, salt, KEY_LENGTH)

  if (keyBuffer.length !== derivedKeyBuffer.length) return false

  return crypto.timingSafeEqual(keyBuffer, derivedKeyBuffer)
}
