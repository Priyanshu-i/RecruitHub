'use server'

import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { recruiterProfiles, studentProfiles, users } from '@/lib/db/schema'
import { comparePassword, hashPassword } from '@/lib/auth/password'
import { createSession, destroySession, homeFor } from '@/lib/auth/session'

export type AuthState = { error?: string } | undefined

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) return { error: 'Enter both your email and password.' }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (!user || !comparePassword(password, user.password)) {
    return { error: 'Incorrect email or password.' }
  }

  await createSession({ id: user.id, email: user.email, role: user.role, name: user.name })
  redirect(homeFor(user.role))
}

/**
 * Used by the demo account cards: signs in with the credentials baked into the
 * seeded demo accounts, so a single click switches personas.
 */
export async function quickLoginAction(formData: FormData): Promise<void> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (!user || !comparePassword(password, user.password)) {
    redirect('/login?error=demo')
  }

  await createSession({ id: user.id, email: user.email, role: user.role, name: user.name })
  redirect(homeFor(user.role))
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const role = String(formData.get('role') ?? '')
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (role !== 'STUDENT' && role !== 'RECRUITER') {
    return { error: 'Choose whether you are a student or a recruiter.' }
  }
  if (!name || name.length < 2) return { error: 'Enter your full name.' }
  if (!EMAIL_PATTERN.test(email)) return { error: 'Enter a valid email address.' }
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' }

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (existing) return { error: 'An account with this email already exists.' }

  const [created] = await db
    .insert(users)
    .values({ email, password: hashPassword(password), role, name })
    .returning()

  try {
    if (role === 'STUDENT') {
      const rollNumber = String(formData.get('rollNumber') ?? '').trim()
      const branch = String(formData.get('branch') ?? '').trim()
      const cgpa = Number.parseFloat(String(formData.get('cgpa') ?? '0'))
      const graduationYear = Number.parseInt(String(formData.get('graduationYear') ?? '0'), 10)

      if (!rollNumber) return { error: 'Enter your roll number.' }
      if (!branch) return { error: 'Select your branch.' }
      if (!Number.isFinite(cgpa) || cgpa <= 0 || cgpa > 10) return { error: 'CGPA must be between 0 and 10.' }
      if (graduationYear < 2020 || graduationYear > 2040) return { error: 'Enter a valid graduation year.' }

      await db.insert(studentProfiles).values({
        userId: created.id,
        rollNumber,
        branch,
        cgpa,
        graduationYear,
        resumeUrl: String(formData.get('resumeUrl') ?? '').trim(),
        skills: String(formData.get('skills') ?? '').trim(),
        phone: String(formData.get('phone') ?? '').trim(),
      })
    } else {
      const companyName = String(formData.get('companyName') ?? '').trim()
      if (!companyName) return { error: 'Enter your company name.' }

      await db.insert(recruiterProfiles).values({
        userId: created.id,
        companyName,
        companyWebsite: String(formData.get('companyWebsite') ?? '').trim(),
        industry: String(formData.get('industry') ?? '').trim(),
        designation: String(formData.get('designation') ?? '').trim(),
      })
    }
  } catch {
    await db.delete(users).where(eq(users.id, created.id))
    return { error: 'That roll number is already registered. Try signing in instead.' }
  }

  await createSession({ id: created.id, email: created.email, role: created.role, name: created.name })
  redirect(homeFor(created.role))
}

export async function logoutAction() {
  await destroySession()
  redirect('/login')
}
