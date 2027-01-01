import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCapIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { listStudentsForAdmin } from '@/lib/data/admin'
import { EntityAvatar, FilterChip, PageHeader, SearchField } from '@/components/shared'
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

export const metadata: Metadata = { title: 'Students' }

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>
}) {
  await requireUser(['TPO_ADMIN'])
  const { q, filter } = await searchParams
  const query = q?.trim().toLowerCase()
  const onlyPlaced = filter === 'placed'

  const students = await listStudentsForAdmin()
  const visible = students
    .filter((student) => (onlyPlaced ? student.offersCount > 0 : true))
    .filter((student) =>
      query
        ? [student.name, student.email, student.rollNumber, student.branch]
            .join(' ')
            .toLowerCase()
            .includes(query)
        : true
    )

  const placedCount = students.filter((student) => student.offersCount > 0).length

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Students"
        description={`${students.length} registered students · ${placedCount} placed. Sorted by CGPA.`}
      />

      <SearchField action="/admin/students" placeholder="Search students" defaultValue={q} />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter students">
        <FilterChip href="/admin/students" active={!onlyPlaced}>
          All
          <span className="text-xs text-muted-foreground">{students.length}</span>
        </FilterChip>
        <FilterChip href="/admin/students?filter=placed" active={onlyPlaced}>
          Placed
          <span className="text-xs text-muted-foreground">{placedCount}</span>
        </FilterChip>
      </div>

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-outline-variant/70 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCapIcon />
            </EmptyMedia>
            <EmptyTitle>No students found</EmptyTitle>
            <EmptyDescription>
              {query ? 'Try a different name, roll number or branch.' : 'No students in this view yet.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-5 py-3">Student</TableHead>
                  <TableHead className="px-5 py-3">Roll no.</TableHead>
                  <TableHead className="px-5 py-3">Branch</TableHead>
                  <TableHead className="px-5 py-3 text-right">CGPA</TableHead>
                  <TableHead className="px-5 py-3 text-right">Applications</TableHead>
                  <TableHead className="px-5 py-3 text-right">Offers</TableHead>
                  <TableHead className="px-5 py-3">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <EntityAvatar
                          name={student.name}
                          variant="person"
                          className="size-9 text-xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{student.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                      {student.rollNumber}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-sm">{student.branch}</TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-sm font-medium tabular-nums">
                      {student.cgpa.toFixed(2)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-sm tabular-nums">
                      {student.applicationsCount}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-sm tabular-nums">
                      {student.offersCount}
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      {student.offersCount > 0 ? (
                        <span className="inline-flex h-6 items-center rounded-lg bg-success-container px-2.5 text-xs font-medium text-on-success-container">
                          Placed
                        </span>
                      ) : (
                        <span className="inline-flex h-6 items-center rounded-lg bg-surface-container-high px-2.5 text-xs font-medium text-muted-foreground">
                          In process
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        Looking for a specific application?{' '}
        <Link href="/admin/applications" className="text-primary hover:underline">
          Browse all applications
        </Link>
      </p>
    </div>
  )
}
