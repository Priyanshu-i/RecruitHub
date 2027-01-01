import type { Metadata } from 'next'
import Link from 'next/link'
import { BriefcaseIcon, CircleCheckIcon, SendIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { getStudentProfile } from '@/lib/data/users'
import { listDrivesForStudent } from '@/lib/data/drives'
import { checkEligibility } from '@/lib/eligibility'
import { PageHeader, SearchField, FilterChip, LinkButton } from '@/components/shared'
import { DriveCard, type DriveCardData } from '@/components/student/drive-card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export const metadata: Metadata = { title: 'Placement drives' }

type FilterKey = 'all' | 'eligible' | 'open' | 'applied'

function buildHref(filter: FilterKey, q?: string) {
  const params = new URLSearchParams()
  if (filter !== 'all') params.set('filter', filter)
  if (q) params.set('q', q)
  const query = params.toString()
  return query ? `/student?${query}` : '/student'
}

export default async function StudentDrivesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>
}) {
  const user = await requireUser(['STUDENT'])
  const { q, filter } = await searchParams
  const query = q?.trim() || undefined

  const [profile, drives] = await Promise.all([
    getStudentProfile(user.id),
    listDrivesForStudent(user.id, { search: query }),
  ])

  const eligibilityProfile = profile ? { cgpa: profile.cgpa, branch: profile.branch } : null

  const decorated: DriveCardData[] = drives.map((drive) => ({
    id: drive.id,
    companyName: drive.companyName,
    title: drive.title,
    description: drive.description,
    ctcLpa: drive.ctcLpa,
    minCgpa: drive.minCgpa,
    eligibleBranches: drive.eligibleBranches,
    jobLocation: drive.jobLocation,
    deadline: drive.deadline,
    status: drive.status,
    applicantCount: drive.applicantCount,
    myApplicationStatus: drive.myApplicationStatus,
    eligibility: checkEligibility(eligibilityProfile, drive),
  }))

  const activeFilter: FilterKey =
    filter === 'eligible' || filter === 'open' || filter === 'applied' ? filter : 'all'

  const counts = {
    all: decorated.length,
    eligible: decorated.filter((d) => d.eligibility.eligible && !d.myApplicationStatus).length,
    open: decorated.filter((d) => d.status === 'OPEN').length,
    applied: decorated.filter((d) => d.myApplicationStatus).length,
  }

  const visible = decorated
    .filter((drive) => {
      if (activeFilter === 'eligible') return drive.eligibility.eligible && !drive.myApplicationStatus
      if (activeFilter === 'open') return drive.status === 'OPEN'
      if (activeFilter === 'applied') return Boolean(drive.myApplicationStatus)
      return true
    })
    .sort((a, b) => {
      const score = (drive: DriveCardData) =>
        drive.myApplicationStatus ? 2 : drive.eligibility.eligible ? 0 : 1
      return score(a) - score(b) || a.deadline.getTime() - b.deadline.getTime()
    })

  const openCount = counts.open
  const profileLine = profile
    ? `CGPA ${profile.cgpa.toFixed(1)} · ${profile.branch}`
    : 'Complete your profile to unlock eligibility checks'

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Placement drives"
        description={`${openCount} open ${openCount === 1 ? 'drive' : 'drives'} matched against your profile — ${profileLine}.`}
        action={
          <LinkButton href="/student/applications" variant="tonal">
            <SendIcon data-icon="inline-start" />
            My applications
          </LinkButton>
        }
      />

      <SearchField
        action="/student"
        placeholder="Search drives, companies, locations"
        defaultValue={query}
        extras={activeFilter !== 'all' ? { filter: activeFilter } : undefined}
      />

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter drives">
          <FilterChip href={buildHref('all', query)} active={activeFilter === 'all'}>
            All
            <span className="text-xs text-muted-foreground">{counts.all}</span>
          </FilterChip>
          <FilterChip href={buildHref('eligible', query)} active={activeFilter === 'eligible'}>
            <CircleCheckIcon className="size-4" aria-hidden="true" />
            Eligible for me
            <span className="text-xs text-muted-foreground">{counts.eligible}</span>
          </FilterChip>
          <FilterChip href={buildHref('open', query)} active={activeFilter === 'open'}>
            <BriefcaseIcon className="size-4" aria-hidden="true" />
            Open
            <span className="text-xs text-muted-foreground">{counts.open}</span>
          </FilterChip>
          <FilterChip href={buildHref('applied', query)} active={activeFilter === 'applied'}>
            <SendIcon className="size-4" aria-hidden="true" />
            Applied
            <span className="text-xs text-muted-foreground">{counts.applied}</span>
          </FilterChip>
        </div>

        {query ? (
          <p className="text-sm text-muted-foreground">
            Showing results for <span className="font-medium text-foreground">“{query}”</span> ·{' '}
            <Link href={buildHref(activeFilter)} className="text-primary hover:underline">
              Clear search
            </Link>
          </p>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-outline-variant/70 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BriefcaseIcon />
            </EmptyMedia>
            <EmptyTitle>
              {query ? 'No drives match your search' : 'Nothing here yet'}
            </EmptyTitle>
            <EmptyDescription>
              {query
                ? 'Try a different company, role or city, or clear the search.'
                : activeFilter === 'applied'
                  ? 'Once you apply to a drive it will show up here.'
                  : 'New drives appear the moment recruiters publish them.'}
            </EmptyDescription>
          </EmptyHeader>
          {query || activeFilter !== 'all' ? (
            <EmptyContent>
              <LinkButton href="/student" variant="tonal">
                Show all drives
              </LinkButton>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((drive) => (
            <DriveCard key={drive.id} drive={drive} />
          ))}
        </div>
      )}
    </div>
  )
}
