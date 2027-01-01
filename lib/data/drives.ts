import 'server-only'
import { and, asc, eq, ilike, or, sql, type SQL } from 'drizzle-orm'
import { db } from '@/lib/db'
import { applications, drives, type ApplicationStatus, type Drive, type DriveStatus } from '@/lib/db/schema'

export type StudentDrive = Drive & {
  applicantCount: number
  myApplicationStatus: ApplicationStatus | null
  myApplicationId: number | null
}

export type RecruiterDrive = Drive & {
  applicantCount: number
  offeredCount: number
}

const applicantCountSql = sql<number>`(select count(*)::int from applications a where a.drive_id = ${drives.id})`
const offeredCountSql = sql<number>`(select count(*)::int from applications a where a.drive_id = ${drives.id} and a.status = 'OFFERED')`

export async function listDrivesForStudent(
  studentId: number,
  opts: { search?: string; status?: DriveStatus } = {}
): Promise<StudentDrive[]> {
  const conditions: SQL[] = []

  if (opts.search) {
    const term = `%${opts.search}%`
    conditions.push(
      or(ilike(drives.title, term), ilike(drives.companyName, term), ilike(drives.jobLocation, term))!
    )
  }
  if (opts.status) conditions.push(eq(drives.status, opts.status))

  const rows = await db
    .select({
      drive: drives,
      applicantCount: applicantCountSql,
      myApplicationStatus: applications.status,
      myApplicationId: applications.id,
    })
    .from(drives)
    .leftJoin(
      applications,
      and(eq(applications.driveId, drives.id), eq(applications.studentId, studentId))
    )
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(drives.deadline))

  return rows.map((row) => ({
    ...row.drive,
    applicantCount: row.applicantCount,
    myApplicationStatus: row.myApplicationStatus,
    myApplicationId: row.myApplicationId,
  }))
}

export async function listRecruiterDrives(recruiterId: number): Promise<RecruiterDrive[]> {
  const rows = await db
    .select({ drive: drives, applicantCount: applicantCountSql, offeredCount: offeredCountSql })
    .from(drives)
    .where(eq(drives.recruiterId, recruiterId))
    .orderBy(asc(drives.deadline))

  return rows.map((row) => ({
    ...row.drive,
    applicantCount: row.applicantCount,
    offeredCount: row.offeredCount,
  }))
}

export async function getDriveById(id: number): Promise<Drive | null> {
  const [drive] = await db.select().from(drives).where(eq(drives.id, id)).limit(1)
  return drive ?? null
}

export type DriveInput = {
  title: string
  description: string
  ctcLpa: number
  minCgpa: number
  eligibleBranches: string
  jobLocation: string
  deadline: Date
}

export async function createDrive(
  recruiterId: number,
  companyName: string,
  input: DriveInput
): Promise<Drive> {
  const [drive] = await db
    .insert(drives)
    .values({
      recruiterId,
      companyName,
      title: input.title,
      description: input.description,
      ctcLpa: input.ctcLpa,
      minCgpa: input.minCgpa,
      eligibleBranches: input.eligibleBranches,
      jobLocation: input.jobLocation,
      deadline: input.deadline,
    })
    .returning()
  return drive
}

export async function updateDrive(id: number, input: Partial<DriveInput> & { status?: DriveStatus }) {
  await db.update(drives).set(input).where(eq(drives.id, id))
}

export async function deleteDrive(id: number) {
  await db.delete(applications).where(eq(applications.driveId, id))
  await db.delete(drives).where(eq(drives.id, id))
}
