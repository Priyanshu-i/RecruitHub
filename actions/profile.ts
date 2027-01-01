'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { requireUser } from '@/lib/auth/session'
import { upsertRecruiterProfile, upsertStudentProfile } from '@/lib/data/users'

export type ProfileFormState = { error?: string; ok?: boolean; message?: string } | undefined

export async function updateStudentProfileAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const user = await requireUser(['STUDENT'])

  const name = String(formData.get('name') ?? '').trim()
  const rollNumber = String(formData.get('rollNumber') ?? '').trim()
  const branch = String(formData.get('branch') ?? '').trim()
  const cgpa = Number.parseFloat(String(formData.get('cgpa') ?? ''))
  const graduationYear = Number.parseInt(String(formData.get('graduationYear') ?? ''), 10)

  if (name.length < 2) return { error: 'Enter your full name.' }
  if (!rollNumber) return { error: 'Enter your roll number.' }
  if (!branch) return { error: 'Select your branch.' }
  if (!Number.isFinite(cgpa) || cgpa <= 0 || cgpa > 10) return { error: 'CGPA must be between 0 and 10.' }
  if (graduationYear < 2020 || graduationYear > 2040) return { error: 'Enter a valid graduation year.' }

  await db.update(users).set({ name }).where(eq(users.id, user.id))

  await upsertStudentProfile(user.id, {
    rollNumber,
    branch,
    cgpa,
    graduationYear,
    resumeUrl: String(formData.get('resumeUrl') ?? '').trim(),
    skills: String(formData.get('skills') ?? '').trim(),
    phone: String(formData.get('phone') ?? '').trim(),
  })

  revalidatePath('/student/profile')
  revalidatePath('/student')
  revalidatePath('/student/applications')
  return { ok: true, message: 'Profile updated.' }
}

export async function updateRecruiterProfileAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const user = await requireUser(['RECRUITER'])

  const name = String(formData.get('name') ?? '').trim()
  const companyName = String(formData.get('companyName') ?? '').trim()

  if (name.length < 2) return { error: 'Enter your full name.' }
  if (!companyName) return { error: 'Enter your company name.' }

  await db.update(users).set({ name }).where(eq(users.id, user.id))
  await upsertRecruiterProfile(user.id, {
    companyName,
    companyWebsite: String(formData.get('companyWebsite') ?? '').trim(),
    industry: String(formData.get('industry') ?? '').trim(),
    designation: String(formData.get('designation') ?? '').trim(),
  })

  revalidatePath('/recruiter/profile')
  revalidatePath('/recruiter')
  return { ok: true, message: 'Company profile updated.' }
}
