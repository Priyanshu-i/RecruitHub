import 'server-only'
import crypto from 'crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { appSettings, users, type Role } from '@/lib/db/schema'
import { SESSION_TTL_SECONDS, signToken, verifyToken } from './jwt'

const COOKIE_NAME = 'rh_session'

export type SessionUser = {
  id: number
  email: string
  role: Role
  name: string
}

export function homeFor(role: Role): string {
  if (role === 'STUDENT') return '/student'
  if (role === 'RECRUITER') return '/recruiter'
  return '/admin'
}

let cachedSecret: string | null = null

/**
 * Signing secret: an explicit AUTH_SECRET env var wins, otherwise a random
 * secret is generated once and stored in Postgres so every serverless instance
 * verifies sessions with the same key.
 */
async function getAuthSecret(): Promise<string> {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET
  if (cachedSecret) return cachedSecret

  const [existing] = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, 'auth_secret'))
    .limit(1)

  if (existing) {
    cachedSecret = existing.value
    return existing.value
  }

  const generated = crypto.randomBytes(48).toString('hex')
  await db
    .insert(appSettings)
    .values({ key: 'auth_secret', value: generated })
    .onConflictDoNothing()

  const [row] = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, 'auth_secret'))
    .limit(1)

  cachedSecret = row.value
  return cachedSecret
}

export async function createSession(user: SessionUser): Promise<void> {
  const secret = await getAuthSecret()
  const token = signToken(user, secret, SESSION_TTL_SECONDS)
  const store = await cookies()
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    // SameSite=None + Secure keeps the session alive inside the v0 preview iframe.
    sameSite: 'none',
    secure: true,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function destroySession(): Promise<void> {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(COOKIE_NAME)?.value
  if (!token) return null

  const secret = await getAuthSecret()
  const claims = verifyToken(token, secret)
  if (!claims) return null

  const [user] = await db
    .select({ id: users.id, email: users.email, role: users.role, name: users.name })
    .from(users)
    .where(eq(users.id, claims.id))
    .limit(1)

  return user ?? null
}

export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect('/login')
  if (roles && !roles.includes(user.role)) redirect(homeFor(user.role))
  return user
}
