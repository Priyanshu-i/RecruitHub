import type { Metadata } from 'next'
import { ClipboardListIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { listAllApplications } from '@/lib/data/applications'
import { APPLICATION_STATUSES, APPLICATION_STATUS_META } from '@/lib/constants'
import { formatDate, formatCtc } from '@/lib/format'
import { FilterChip, PageHeader, StatusBadge } from '@/components/shared'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import type { ApplicationStatus } from '@/lib/db/schema'

export const metadata: Metadata = { title: 'Applications' }

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  await requireUser(['TPO_ADMIN'])
  const { status } = await searchParams
  const activeStatus = APPLICATION_STATUSES.includes(status as ApplicationStatus)
    ? (status as ApplicationStatus)
    : null

  const applications = await listAllApplications()
  const visible = activeStatus
    ? applications.filter((application) => application.status === activeStatus)
    : applications

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Applications"
        description={`${applications.length} applications across every drive, newest first.`}
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        <FilterChip href="/admin/applications" active={!activeStatus}>
          All
          <span className="text-xs text-muted-foreground">{applications.length}</span>
        </FilterChip>
        {APPLICATION_STATUSES.map((statusOption) => {
          const count = applications.filter((app) => app.status === statusOption).length
          return (
            <FilterChip
              key={statusOption}
              href={`/admin/applications?status=${statusOption}`}
              active={activeStatus === statusOption}
            >
              {APPLICATION_STATUS_META[statusOption].label}
              <span className="text-xs text-muted-foreground">{count}</span>
            </FilterChip>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-outline-variant/70 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardListIcon />
            </EmptyMedia>
            <EmptyTitle>No applications in this view</EmptyTitle>
            <EmptyDescription>Try another status filter.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-5 py-3">Student</TableHead>
                  <TableHead className="px-5 py-3">Drive</TableHead>
                  <TableHead className="px-5 py-3">Status</TableHead>
                  <TableHead className="px-5 py-3">Applied</TableHead>
                  <TableHead className="px-5 py-3">Recruiter note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell className="px-5 py-3.5">
                      <p className="text-sm font-medium">{application.studentName}</p>
                      <p className="text-xs text-muted-foreground">
                        {application.branch} · CGPA {Number(application.cgpa).toFixed(1)}
                      </p>
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      <p className="text-sm font-medium">{application.driveTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {application.companyName} · {formatCtc(application.ctcLpa)}
                      </p>
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      <StatusBadge status={application.status} />
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                      {formatDate(application.appliedAt)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      <p className="line-clamp-2 w-56 text-sm text-muted-foreground">
                        {application.feedback || '—'}
                      </p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  )
}
