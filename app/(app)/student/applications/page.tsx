import type { Metadata } from 'next'
import { ClipboardListIcon, SendIcon, TrophyIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { listStudentApplications } from '@/lib/data/applications'
import { LinkButton, PageHeader, StatCard } from '@/components/shared'
import { ApplicationCard } from '@/components/student/application-card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export const metadata: Metadata = { title: 'My applications' }

export default async function StudentApplicationsPage() {
  const user = await requireUser(['STUDENT'])
  const applications = await listStudentApplications(user.id)

  const offers = applications.filter((app) => app.status === 'OFFERED').length
  const inProgress = applications.filter((app) =>
    ['APPLIED', 'SHORTLISTED', 'INTERVIEW'].includes(app.status)
  ).length

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My applications"
        description="Every application you have submitted, with live status updates from recruiters."
        action={
          <LinkButton href="/student" variant="tonal">
            <SendIcon data-icon="inline-start" />
            Find drives
          </LinkButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total applications"
          value={applications.length}
          icon={ClipboardListIcon}
          hint="All drives you applied to"
        />
        <StatCard
          label="In progress"
          value={inProgress}
          icon={SendIcon}
          hint="Under review, shortlisted or interviewing"
        />
        <StatCard
          label="Offers"
          value={offers}
          icon={TrophyIcon}
          hint={offers > 0 ? 'Congratulations!' : 'Keep applying to open drives'}
        />
      </div>

      {applications.length === 0 ? (
        <Empty className="border border-dashed border-outline-variant/70 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardListIcon />
            </EmptyMedia>
            <EmptyTitle>No applications yet</EmptyTitle>
            <EmptyDescription>
              Browse open placement drives and apply to the ones that match your profile.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <LinkButton href="/student">Browse drives</LinkButton>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map((application) => (
            <ApplicationCard key={application.id} application={application} />
          ))}
        </div>
      )}
    </div>
  )
}
