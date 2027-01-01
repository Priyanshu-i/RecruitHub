import 'server-only'
import { count, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  applications,
  drives,
  recruiterProfiles,
  studentProfiles,
  users,
  type ApplicationStatus,
  type DriveStatus,
} from '@/lib/db/schema'

export type PlacementStats = {
  totalStudents: number
  placedStudents: number
  placementPercentage: number
  totalDrives: number
  activeDrives: number
  totalApplications: number
  totalOffers: number
  ongoingInterviews: number
  shortlistedCandidates: number
  averageCtc: number
  highestCtc: number
  lowestCtc: number
  branchDistribution: { branch: string; totalStudents: number; placedStudents: number }[]
  pipeline: { status: ApplicationStatus; count: number }[]
}

export async function getPlacementStats(): Promise<PlacementStats> {
  const [studentRow] = await db
    .select({ total: count() })
    .from(users)
    .where(eq(users.role, 'STUDENT'))

  const [driveRow] = await db
    .select({
      total: count(),
      active: sql<number>`count(*) filter (where ${drives.status} = 'OPEN')::int`,
    })
    .from(drives)

  const [appRow] = await db
    .select({
      total: count(),
      offers: sql<number>`count(*) filter (where ${applications.status} = 'OFFERED')::int`,
      interviews: sql<number>`count(*) filter (where ${applications.status} = 'INTERVIEW')::int`,
      shortlisted: sql<number>`count(*) filter (where ${applications.status} = 'SHORTLISTED')::int`,
    })
    .from(applications)

  const [placedRow] = await db
    .select({ placed: sql<number>`count(distinct ${applications.studentId})::int` })
    .from(applications)
    .where(eq(applications.status, 'OFFERED'))

  const [ctcRow] = await db
    .select({
      average: sql<number>`coalesce(round(avg(${drives.ctcLpa})::numeric, 1), 0)::float`,
      highest: sql<number>`coalesce(max(${drives.ctcLpa}), 0)::float`,
      lowest: sql<number>`coalesce(min(${drives.ctcLpa}), 0)::float`,
    })
    .from(applications)
    .innerJoin(drives, eq(applications.driveId, drives.id))
    .where(eq(applications.status, 'OFFERED'))

  const branchDistribution = await db
    .select({
      branch: studentProfiles.branch,
      totalStudents: sql<number>`count(distinct ${studentProfiles.userId})::int`,
      placedStudents: sql<number>`count(distinct case when ${applications.status} = 'OFFERED' then ${applications.studentId} end)::int`,
    })
    .from(studentProfiles)
    .leftJoin(applications, eq(studentProfiles.userId, applications.studentId))
    .groupBy(studentProfiles.branch)
    .orderBy(desc(sql`count(distinct ${studentProfiles.userId})`))

  const pipelineRows = await db
    .select({ status: applications.status, count: sql<number>`count(*)::int` })
    .from(applications)
    .groupBy(applications.status)

  const totalStudents = Number(studentRow?.total ?? 0)
  const placedStudents = Number(placedRow?.placed ?? 0)

  return {
    totalStudents,
    placedStudents,
    placementPercentage:
      totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 1000) / 10 : 0,
    totalDrives: Number(driveRow?.total ?? 0),
    activeDrives: Number(driveRow?.active ?? 0),
    totalApplications: Number(appRow?.total ?? 0),
    totalOffers: Number(appRow?.offers ?? 0),
    ongoingInterviews: Number(appRow?.interviews ?? 0),
    shortlistedCandidates: Number(appRow?.shortlisted ?? 0),
    averageCtc: Number(ctcRow?.average ?? 0),
    highestCtc: Number(ctcRow?.highest ?? 0),
    lowestCtc: Number(ctcRow?.lowest ?? 0),
    branchDistribution: branchDistribution.map((row) => ({
      branch: row.branch,
      totalStudents: Number(row.totalStudents),
      placedStudents: Number(row.placedStudents),
    })),
    pipeline: pipelineRows.map((row) => ({ status: row.status, count: Number(row.count) })),
  }
}

export type AdminStudent = {
  id: number
  name: string
  email: string
  rollNumber: string
  branch: string
  cgpa: number
  graduationYear: number
  skills: string
  applicationsCount: number
  offersCount: number
}

export async function listStudentsForAdmin(): Promise<AdminStudent[]> {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      rollNumber: sql<string>`coalesce(${studentProfiles.rollNumber}, '—')`,
      branch: sql<string>`coalesce(${studentProfiles.branch}, '—')`,
      cgpa: sql<number>`coalesce(${studentProfiles.cgpa}, 0)`,
      graduationYear: sql<number>`coalesce(${studentProfiles.graduationYear}, 0)`,
      skills: sql<string>`coalesce(${studentProfiles.skills}, '')`,
      applicationsCount: sql<number>`(select count(*)::int from applications a where a.student_id = ${users.id})`,
      offersCount: sql<number>`(select count(*)::int from applications a where a.student_id = ${users.id} and a.status = 'OFFERED')`,
    })
    .from(users)
    .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
    .where(eq(users.role, 'STUDENT'))
    .orderBy(desc(sql`coalesce(${studentProfiles.cgpa}, 0)`))

  return rows.map((row) => ({
    ...row,
    cgpa: Number(row.cgpa),
    graduationYear: Number(row.graduationYear),
    applicationsCount: Number(row.applicationsCount),
    offersCount: Number(row.offersCount),
  }))
}

export type AdminDrive = {
  id: number
  title: string
  companyName: string
  recruiterName: string
  ctcLpa: number
  minCgpa: number
  eligibleBranches: string
  jobLocation: string
  deadline: Date
  status: DriveStatus
  applicantCount: number
  offeredCount: number
}

export async function listDrivesForAdmin(): Promise<AdminDrive[]> {
  const rows = await db
    .select({
      id: drives.id,
      title: drives.title,
      companyName: drives.companyName,
      recruiterName: sql<string>`coalesce(${users.name}, 'Unknown')`,
      ctcLpa: drives.ctcLpa,
      minCgpa: drives.minCgpa,
      eligibleBranches: drives.eligibleBranches,
      jobLocation: drives.jobLocation,
      deadline: drives.deadline,
      status: drives.status,
      applicantCount: sql<number>`(select count(*)::int from applications a where a.drive_id = ${drives.id})`,
      offeredCount: sql<number>`(select count(*)::int from applications a where a.drive_id = ${drives.id} and a.status = 'OFFERED')`,
    })
    .from(drives)
    .leftJoin(recruiterProfiles, eq(recruiterProfiles.userId, drives.recruiterId))
    .leftJoin(users, eq(users.id, drives.recruiterId))
    .orderBy(desc(drives.createdAt))

  return rows.map((row) => ({
    ...row,
    applicantCount: Number(row.applicantCount),
    offeredCount: Number(row.offeredCount),
  }))
}
