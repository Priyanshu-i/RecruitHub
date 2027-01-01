import type { Metadata } from 'next'
import Link from 'next/link'
import { BriefcaseIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { listDrivesForAdmin } from '@/lib/data/admin'
import { DRIVE_STATUS_META } from '@/lib/constants'
import { formatCtc, formatDate } from '@/lib/format'
import { PageHeader } from '@/components/shared'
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
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Drives' }

export default async function AdminDrivesPage() {
  await requireUser(['TPO_ADMIN'])
  const drives = await listDrivesForAdmin()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Placement drives"
        description={`${drives.length} drives from every recruiter, with live applicant counts.`}
      />

      {drives.length === 0 ? (
        <Empty className="border border-dashed border-outline-variant/70 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BriefcaseIcon />
            </EmptyMedia>
            <EmptyTitle>No drives posted yet</EmptyTitle>
            <EmptyDescription>
              Drives appear here as soon as recruiters publish them.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-5 py-3">Drive</TableHead>
                  <TableHead className="px-5 py-3">Recruiter</TableHead>
                  <TableHead className="px-5 py-3 text-right">CTC</TableHead>
                  <TableHead className="px-5 py-3 text-right">Min CGPA</TableHead>
                  <TableHead className="px-5 py-3">Deadline</TableHead>
                  <TableHead className="px-5 py-3 text-right">Applicants</TableHead>
                  <TableHead className="px-5 py-3 text-right">Offers</TableHead>
                  <TableHead className="px-5 py-3">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drives.map((drive) => {
                  const statusMeta = DRIVE_STATUS_META[drive.status]
                  return (
                    <TableRow key={drive.id}>
                      <TableCell className="px-5 py-3.5">
                        <Link
                          href={`/recruiter/drives/${drive.id}`}
                          className="flex flex-col gap-0.5 rounded-lg outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
                        >
                          <span className="text-sm font-medium">{drive.title}</span>
                          <span className="text-xs text-muted-foreground">
                            {drive.companyName} · {drive.jobLocation}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                        {drive.recruiterName}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-right text-sm font-medium tabular-nums">
                        {formatCtc(drive.ctcLpa)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-right text-sm tabular-nums">
                        {drive.minCgpa.toFixed(1)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                        {formatDate(drive.deadline)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-right text-sm tabular-nums">
                        {drive.applicantCount}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-right text-sm tabular-nums">
                        {drive.offeredCount}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <span
                          className={cn(
                            'inline-flex h-6 items-center rounded-lg px-2.5 text-xs font-medium',
                            statusMeta.className
                          )}
                        >
                          {statusMeta.label}
                        </span>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  )
}
