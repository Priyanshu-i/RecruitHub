import 'server-only'
import { and, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  applications,
  drives,
  studentProfiles,
  users,
  type ApplicationStatus,
  type Drive,
} from '@/lib/db/schema'

export type StudentApplicationItem = {
  id: number
  status: ApplicationStatus
  feedback: string
  appliedAt: Date
  updatedAt: Date
  driveId: number
  driveTitle: string
  companyName: string
  ctcLpa: number
  jobLocation: string
  deadline: Date
  driveStatus: Drive['status']
}

export async function listStudentApplications(studentId: number): Promise<StudentApplicationItem[]> {
  const rows = await db
    .select({
      id: applications.id,
      status: applications.status,
      feedback: applications.recruiterFeedback,
      appliedAt: applications.appliedAt,
      updatedAt: applications.updatedAt,
      driveId: drives.id,
      driveTitle: drives.title,
      companyName: drives.companyName,
      ctcLpa: drives.ctcLpa,
      jobLocation: drives.jobLocation,
      deadline: drives.deadline,
      driveStatus: drives.status,
    })
    .from(applications)
    .innerJoin(drives, eq(applications.driveId, drives.id))
    .where(eq(applications.studentId, studentId))
    .orderBy(desc(applications.appliedAt))

  return rows
}

export type DriveApplicant = {
  id: number
  status: ApplicationStatus
  feedback: string
  appliedAt: Date
  updatedAt: Date
  studentId: number
  studentName: string
  studentEmail: string
  rollNumber: string
  branch: string
  cgpa: number
  graduationYear: number
  skills: string
  phone: string
  resumeUrl: string
}

export async function listDriveApplicants(driveId: number): Promise<DriveApplicant[]> {
  const rows = await db
    .select({
      id: applications.id,
      status: applications.status,
      feedback: applications.recruiterFeedback,
      appliedAt: applications.appliedAt,
      updatedAt: applications.updatedAt,
      studentId: users.id,
      studentName: users.name,
      studentEmail: users.email,
      rollNumber: studentProfiles.rollNumber,
      branch: studentProfiles.branch,
      cgpa: studentProfiles.cgpa,
      graduationYear: studentProfiles.graduationYear,
      skills: studentProfiles.skills,
      phone: studentProfiles.phone,
      resumeUrl: studentProfiles.resumeUrl,
    })
    .from(applications)
    .innerJoin(users, eq(applications.studentId, users.id))
    .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
    .where(eq(applications.driveId, driveId))
    .orderBy(desc(applications.appliedAt))

  return rows as DriveApplicant[]
}

export async function findApplication(driveId: number, studentId: number) {
  const [row] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.driveId, driveId), eq(applications.studentId, studentId)))
    .limit(1)
  return row ?? null
}

export async function createApplication(driveId: number, studentId: number) {
  const [row] = await db.insert(applications).values({ driveId, studentId }).returning()
  return row
}

export async function getApplicationById(id: number) {
  const [row] = await db.select().from(applications).where(eq(applications.id, id)).limit(1)
  return row ?? null
}

export async function updateApplication(
  id: number,
  patch: { status: ApplicationStatus; feedback: string }
) {
  await db
    .update(applications)
    .set({ status: patch.status, recruiterFeedback: patch.feedback, updatedAt: new Date() })
    .where(eq(applications.id, id))
}

export type AdminApplicationItem = {
  id: number
  status: ApplicationStatus
  feedback: string
  appliedAt: Date
  updatedAt: Date
  driveId: number
  driveTitle: string
  companyName: string
  ctcLpa: number
  studentId: number
  studentName: string
  studentEmail: string
  branch: string
  cgpa: number
}

export async function listAllApplications(): Promise<AdminApplicationItem[]> {
  const rows = await db
    .select({
      id: applications.id,
      status: applications.status,
      feedback: applications.recruiterFeedback,
      appliedAt: applications.appliedAt,
      updatedAt: applications.updatedAt,
      driveId: drives.id,
      driveTitle: drives.title,
      companyName: drives.companyName,
      ctcLpa: drives.ctcLpa,
      studentId: users.id,
      studentName: users.name,
      studentEmail: users.email,
      branch: sql<string>`coalesce(${studentProfiles.branch}, '—')`,
      cgpa: sql<number>`coalesce(${studentProfiles.cgpa}, 0)`,
    })
    .from(applications)
    .innerJoin(drives, eq(applications.driveId, drives.id))
    .innerJoin(users, eq(applications.studentId, users.id))
    .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
    .orderBy(desc(applications.appliedAt))

  return rows as AdminApplicationItem[]
}
