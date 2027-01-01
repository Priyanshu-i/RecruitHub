import type { Metadata } from 'next'
import {
  ArrowRightIcon,
  BriefcaseIcon,
  IndianRupeeIcon,
  SendIcon,
  TrendingUpIcon,
  TrophyIcon,
} from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { getPlacementStats } from '@/lib/data/admin'
import { listAllApplications } from '@/lib/data/applications'
import { LinkButton, PageHeader, StatCard, StatusBadge } from '@/components/shared'
import { BranchPlacementChart, PipelineChart } from '@/components/admin/overview-charts'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

export const metadata: Metadata = { title: 'Placement overview' }

export default async function AdminOverviewPage() {
  await requireUser(['TPO_ADMIN'])

  const [stats, applications] = await Promise.all([getPlacementStats(), listAllApplications()])
  const recent = applications.slice(0, 6)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Placement overview"
        description="Institute-wide placement activity, updated live from every drive and application."
        action={
          <LinkButton href="/admin/applications" variant="tonal">
            All applications
            <ArrowRightIcon data-icon="inline-end" />
          </LinkButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students placed"
          value={`${stats.placementPercentage}%`}
          icon={TrendingUpIcon}
          hint={`${stats.placedStudents} of ${stats.totalStudents} students have an offer`}
        />
        <StatCard
          label="Offers rolled out"
          value={stats.totalOffers}
          icon={TrophyIcon}
          hint={`${stats.ongoingInterviews} interviews in progress`}
        />
        <StatCard
          label="Active drives"
          value={stats.activeDrives}
          icon={BriefcaseIcon}
          hint={`${stats.totalDrives} drives posted this season`}
        />
        <StatCard
          label="Average offer CTC"
          value={`${stats.averageCtc} LPA`}
          icon={IndianRupeeIcon}
          hint={
            stats.totalOffers > 0
              ? `Highest ${stats.highestCtc} LPA · lowest ${stats.lowestCtc} LPA`
              : 'No offers recorded yet'
          }
        />
      </div>

      <Card className="gap-3">
        <CardHeader>
          <CardTitle>Placement progress</CardTitle>
          <CardDescription>
            {stats.placedStudents} placed out of {stats.totalStudents} registered students ·{' '}
            {stats.totalApplications} applications received
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Progress
            value={stats.placementPercentage}
            aria-label="Placement percentage"
            className="[&_[data-slot=progress-track]]:h-2"
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>0%</span>
            <span className="font-medium text-foreground">{stats.placementPercentage}% placed</span>
            <span>100%</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Branch-wise placement</CardTitle>
            <CardDescription>Registered students compared with placed students</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.branchDistribution.length ? (
              <BranchPlacementChart data={stats.branchDistribution} />
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Branch data appears once students register.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Application pipeline</CardTitle>
            <CardDescription>Where every application currently stands</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.pipeline.length ? (
              <PipelineChart data={stats.pipeline} />
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Pipeline data appears once students start applying.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b border-border/70 px-5 py-4">
          <CardTitle className="flex items-center gap-2">
            <SendIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            Recent applications
          </CardTitle>
          <CardAction>
            <LinkButton href="/admin/applications" variant="ghost" size="sm">
              View all
            </LinkButton>
          </CardAction>
        </CardHeader>
        <ul className="divide-y divide-border/70">
          {recent.map((application) => (
            <li
              key={application.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{application.studentName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {application.companyName} · {application.driveTitle}
                </p>
              </div>
              <StatusBadge status={application.status} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
