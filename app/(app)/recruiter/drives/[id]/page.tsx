import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  ArrowLeftIcon,
  CalendarClockIcon,
  GraduationCapIcon,
  IndianRupeeIcon,
  MapPinIcon,
  UsersIcon,
} from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { getDriveById } from '@/lib/data/drives'
import { listDriveApplicants } from '@/lib/data/applications'
import { APPLICATION_STATUSES, DRIVE_STATUS_META } from '@/lib/constants'
import { formatCtc, formatDate, formatDateTime } from '@/lib/format'
import { BackLink, EntityAvatar } from '@/components/shared'
import { ApplicantCard } from '@/components/recruiter/applicant-card'
import { DriveDetailActions } from '@/components/recruiter/drive-detail-actions'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Drive applicants' }

export default async function DriveDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireUser(['RECRUITER', 'TPO_ADMIN'])
  const { id } = await params
  const driveId = Number(id)

  if (!Number.isInteger(driveId)) notFound()

  const drive = await getDriveById(driveId)
  if (!drive) notFound()
  if (user.role === 'RECRUITER' && drive.recruiterId !== user.id) notFound()

  const applicants = await listDriveApplicants(driveId)
  const backHref = user.role === 'RECRUITER' ? '/recruiter' : '/admin/drives'
  const statusMeta = DRIVE_STATUS_META[drive.status]

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={backHref}>
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        Back to drives
      </BackLink>

      <section className="flex flex-col gap-5 rounded-3xl bg-surface-container-low p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3.5">
            <EntityAvatar name={drive.companyName} className="size-12" />
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">{drive.companyName}</p>
              <h1 className="font-heading text-2xl leading-tight font-medium tracking-tight text-balance">
                {drive.title}
              </h1>
              <span
                className={cn(
                  'mt-1 inline-flex h-6 w-fit items-center rounded-lg px-2.5 text-xs font-medium',
                  statusMeta.className
                )}
              >
                {statusMeta.label}
              </span>
            </div>
          </div>

          <DriveDetailActions
            drive={{
              id: drive.id,
              title: drive.title,
              description: drive.description,
              ctcLpa: drive.ctcLpa,
              minCgpa: drive.minCgpa,
              eligibleBranches: drive.eligibleBranches,
              jobLocation: drive.jobLocation,
              deadline: drive.deadline,
              status: drive.status,
            }}
            redirectTo={backHref}
          />
        </div>

        <p className="max-w-3xl text-sm leading-relaxed text-pretty text-foreground/90">
          {drive.description}
        </p>

        <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <IndianRupeeIcon className="size-3.5" aria-hidden="true" />
              CTC
            </dt>
            <dd className="font-medium">{formatCtc(drive.ctcLpa)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <GraduationCapIcon className="size-3.5" aria-hidden="true" />
              Minimum CGPA
            </dt>
            <dd className="font-medium">{drive.minCgpa.toFixed(1)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPinIcon className="size-3.5" aria-hidden="true" />
              Location
            </dt>
            <dd className="font-medium">{drive.jobLocation}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClockIcon className="size-3.5" aria-hidden="true" />
              Deadline
            </dt>
            <dd className="font-medium">{formatDateTime(drive.deadline)}</dd>
          </div>
        </dl>

        <p className="text-xs text-muted-foreground">
          Eligible branches: {drive.eligibleBranches} · Posted {formatDate(drive.createdAt)}
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {APPLICATION_STATUSES.map((status) => {
          const count = applicants.filter((applicant) => applicant.status === status).length
          return (
            <div
              key={status}
              className="flex items-baseline gap-2 rounded-2xl bg-surface-container-low px-4 py-2.5"
            >
              <span className="text-xl font-medium tabular-nums">{count}</span>
              <span className="text-xs text-muted-foreground">
                {status.charAt(0) + status.slice(1).toLowerCase()}
              </span>
            </div>
          )
        })}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 font-heading text-lg font-medium">
          <UsersIcon className="size-5 text-muted-foreground" aria-hidden="true" />
          Applicants
          <span className="text-sm font-normal text-muted-foreground">({applicants.length})</span>
        </h2>

        {applicants.length === 0 ? (
          <Empty className="border border-dashed border-outline-variant/70 py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UsersIcon />
              </EmptyMedia>
              <EmptyTitle>No applications yet</EmptyTitle>
              <EmptyDescription>
                Applications will appear here as soon as eligible students apply.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col gap-3">
            {applicants.map((applicant) => (
              <ApplicantCard
                key={applicant.id}
                applicant={{
                  id: applicant.id,
                  status: applicant.status,
                  feedback: applicant.feedback,
                  appliedAt: applicant.appliedAt,
                  updatedAt: applicant.updatedAt,
                  studentName: applicant.studentName,
                  studentEmail: applicant.studentEmail,
                  rollNumber: applicant.rollNumber,
                  branch: applicant.branch,
                  cgpa: applicant.cgpa,
                  graduationYear: applicant.graduationYear,
                  skills: applicant.skills,
                  phone: applicant.phone,
                  resumeUrl: applicant.resumeUrl,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
