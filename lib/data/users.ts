import 'server-only'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { recruiterProfiles, studentProfiles } from '@/lib/db/schema'

export async function getStudentProfile(userId: number) {
  const [profile] = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, userId))
    .limit(1)
  return profile ?? null
}

export async function getRecruiterProfile(userId: number) {
  const [profile] = await db
    .select()
    .from(recruiterProfiles)
    .where(eq(recruiterProfiles.userId, userId))
    .limit(1)
  return profile ?? null
}

export type StudentProfileInput = {
  rollNumber: string
  branch: string
  cgpa: number
  graduationYear: number
  resumeUrl: string
  skills: string
  phone: string
}

export async function upsertStudentProfile(userId: number, input: StudentProfileInput) {
  await db
    .insert(studentProfiles)
    .values({ userId, ...input })
    .onConflictDoUpdate({ target: studentProfiles.userId, set: input })
}

export type RecruiterProfileInput = {
  companyName: string
  companyWebsite: string
  industry: string
  designation: string
}

export async function upsertRecruiterProfile(userId: number, input: RecruiterProfileInput) {
  await db
    .insert(recruiterProfiles)
    .values({ userId, ...input })
    .onConflictDoUpdate({ target: recruiterProfiles.userId, set: input })
}
