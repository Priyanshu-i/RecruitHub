import { pgTable, serial, text, integer, real, boolean, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').$type<'STUDENT' | 'RECRUITER' | 'TPO_ADMIN'>().notNull(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const studentProfiles = pgTable('student_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().unique(),
  rollNumber: text('roll_number').notNull().unique(),
  branch: text('branch').notNull(),
  cgpa: real('cgpa').notNull(),
  graduationYear: integer('graduation_year').notNull(),
  resumeUrl: text('resume_url').notNull().default(''),
  skills: text('skills').notNull().default(''),
  phone: text('phone').notNull().default(''),
  isVerified: boolean('is_verified').notNull().default(true),
})

export const recruiterProfiles = pgTable('recruiter_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().unique(),
  companyName: text('company_name').notNull(),
  companyWebsite: text('company_website').notNull().default(''),
  industry: text('industry').notNull().default(''),
  designation: text('designation').notNull().default(''),
})

export const drives = pgTable('drives', {
  id: serial('id').primaryKey(),
  recruiterId: integer('recruiter_id').notNull(),
  companyName: text('company_name').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  ctcLpa: real('ctc_lpa').notNull(),
  minCgpa: real('min_cgpa').notNull().default(6),
  eligibleBranches: text('eligible_branches').notNull(),
  jobLocation: text('job_location').notNull(),
  deadline: timestamp('deadline', { withTimezone: true }).notNull(),
  status: text('status').$type<'OPEN' | 'CLOSED' | 'COMPLETED'>().notNull().default('OPEN'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const applications = pgTable('applications', {
  id: serial('id').primaryKey(),
  driveId: integer('drive_id').notNull(),
  studentId: integer('student_id').notNull(),
  status: text('status')
    .$type<'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'REJECTED'>()
    .notNull()
    .default('APPLIED'),
  appliedAt: timestamp('applied_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  recruiterFeedback: text('recruiter_feedback').notNull().default(''),
})

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
})

export type User = typeof users.$inferSelect
export type StudentProfile = typeof studentProfiles.$inferSelect
export type RecruiterProfile = typeof recruiterProfiles.$inferSelect
export type Drive = typeof drives.$inferSelect
export type Application = typeof applications.$inferSelect

export type Role = User['role']
export type ApplicationStatus = Application['status']
export type DriveStatus = Drive['status']
