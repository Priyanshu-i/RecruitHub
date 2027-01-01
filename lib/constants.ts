import type { ApplicationStatus, DriveStatus } from '@/lib/db/schema'

export const DEMO_ACCOUNTS = [
  {
    group: 'Students',
    accounts: [
      { label: 'Alice Chen', meta: 'CGPA 9.1 · CSE', email: 'alice@student.edu', password: 'Student@123' },
      { label: 'Bob Smith', meta: 'CGPA 7.8 · IT', email: 'bob@student.edu', password: 'Student@123' },
      { label: 'Charlie Dave', meta: 'CGPA 6.8 · ECE', email: 'charlie@student.edu', password: 'Student@123' },
    ],
  },
  {
    group: 'Recruiters',
    accounts: [
      { label: 'Google', meta: 'google@recruiter.com', email: 'google@recruiter.com', password: 'Recruiter@123' },
      { label: 'Microsoft', meta: 'microsoft@recruiter.com', email: 'microsoft@recruiter.com', password: 'Recruiter@123' },
      { label: 'Amazon', meta: 'amazon@recruiter.com', email: 'amazon@recruiter.com', password: 'Recruiter@123' },
    ],
  },
  {
    group: 'Placement office',
    accounts: [
      { label: 'TPO Admin', meta: 'admin@college.edu', email: 'admin@college.edu', password: 'Admin@123' },
    ],
  },
] as const

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; className: string; dot: string }
> = {
  APPLIED: {
    label: 'Applied',
    className: 'bg-surface-container-high text-foreground',
    dot: 'bg-outline',
  },
  SHORTLISTED: {
    label: 'Shortlisted',
    className: 'bg-warning-container text-on-warning-container',
    dot: 'bg-warning',
  },
  INTERVIEW: {
    label: 'Interview',
    className: 'bg-info-container text-on-info-container',
    dot: 'bg-primary',
  },
  OFFERED: {
    label: 'Offered',
    className: 'bg-success-container text-on-success-container',
    dot: 'bg-success',
  },
  REJECTED: {
    label: 'Not selected',
    className: 'bg-error-container text-on-error-container',
    dot: 'bg-destructive',
  },
}

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'APPLIED',
  'SHORTLISTED',
  'INTERVIEW',
  'OFFERED',
  'REJECTED',
]

export const DRIVE_STATUS_META: Record<DriveStatus, { label: string; className: string }> = {
  OPEN: { label: 'Open', className: 'bg-success-container text-on-success-container' },
  CLOSED: { label: 'Closed', className: 'bg-surface-container-high text-muted-foreground' },
  COMPLETED: { label: 'Completed', className: 'bg-info-container text-on-info-container' },
}

export const BRANCHES = [
  'Computer Science and Engineering',
  'Information Technology',
  'Electronics and Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
]

export const BRANCH_CODES = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE']
