import type { Metadata } from 'next'
import { BriefcaseIcon, ClipboardListIcon, TrophyIcon, UsersIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { getRecruiterProfile } from '@/lib/data/users'
import { listRecruiterDrives } from '@/lib/data/drives'
import { PageHeader, SearchField, StatCard } from '@/components/shared'
import { DriveFormDialog } from '@/components/recruiter/drive-form-dialog'
import { RecruiterDriveCard } from '@/components/recruiter/recruiter-drive-card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export const metadata: Metadata = { title: 'My drives' }

export default async function RecruiterDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const user = await requireUser(['RECRUITER'])
  const { q } = await searchParams
  const query = q?.trim().toLowerCase()

  const [profile, drives] = await Promise.all([
    getRecruiterProfile(user.id),
    listRecruiterDrives(user.id),
  ])

  const visible = query
    ? drives.filter((drive) =>
        [drive.title, drive.companyName, drive.jobLocation]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
    : drives

  const openDrives = drives.filter((drive) => drive.status === 'OPEN').length
  const totalApplicants = drives.reduce((sum, drive) => sum + drive.applicantCount, 0)
  const totalOffers = drives.reduce((sum, drive) => sum + drive.offeredCount, 0)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${profile?.companyName ?? 'Your company'} drives`}
        description={
          profile?.designation
            ? `Signed in as ${user.name} · ${profile.designation}. Publish drives, screen applicants and move them through the pipeline.`
            : 'Publish drives, screen applicants and move them through the pipeline.'
        }
        action={<DriveFormDialog />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Drives posted"
          value={drives.length}
          icon={BriefcaseIcon}
          hint={`${openDrives} currently open`}
        />
        <StatCard
          label="Total applicants"
          value={totalApplicants}
          icon={UsersIcon}
          hint="Across all your drives"
        />
        <StatCard
          label="Offers rolled out"
          value={totalOffers}
          icon={TrophyIcon}
          hint="Marked as offered"
        />
        <StatCard
          label="Awaiting review"
          value={drives.reduce((sum, drive) => sum + Math.max(drive.applicantCount - drive.offeredCount, 0), 0)}
          icon={ClipboardListIcon}
          hint="Not yet marked as offered"
        />
      </div>

      <SearchField action="/recruiter" placeholder="Search your drives" defaultValue={q} />

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-outline-variant/70 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BriefcaseIcon />
            </EmptyMedia>
            <EmptyTitle>{query ? 'No drives match your search' : 'No drives posted yet'}</EmptyTitle>
            <EmptyDescription>
              {query
                ? 'Try a different role, location or clear the search.'
                : 'Post your first placement drive to start receiving applications.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map((drive) => (
            <RecruiterDriveCard
              key={drive.id}
              drive={{
                id: drive.id,
                title: drive.title,
                companyName: drive.companyName,
                ctcLpa: drive.ctcLpa,
                minCgpa: drive.minCgpa,
                eligibleBranches: drive.eligibleBranches,
                jobLocation: drive.jobLocation,
                deadline: drive.deadline,
                status: drive.status,
                applicantCount: drive.applicantCount,
                offeredCount: drive.offeredCount,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
