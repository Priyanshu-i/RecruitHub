'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  CalendarClockIcon,
  IndianRupeeIcon,
  MapPinIcon,
  Trash2Icon,
  UsersIcon,
  XCircleIcon,
  RotateCcwIcon,
  ArrowRightIcon,
} from 'lucide-react'
import { deleteDriveAction, setDriveStatusAction } from '@/actions/drives'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import { EntityAvatar, LinkButton } from '@/components/shared'
import { DRIVE_STATUS_META } from '@/lib/constants'
import { deadlineLabel, formatCtc, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DriveStatus } from '@/lib/db/schema'

export type RecruiterDriveCardData = {
  id: number
  title: string
  companyName: string
  ctcLpa: number
  minCgpa: number
  eligibleBranches: string
  jobLocation: string
  deadline: Date
  status: DriveStatus
  applicantCount: number
  offeredCount: number
}

export function RecruiterDriveCard({ drive }: { drive: RecruiterDriveCardData }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const statusMeta = DRIVE_STATUS_META[drive.status]

  function changeStatus(status: DriveStatus) {
    startTransition(async () => {
      const result = await setDriveStatusAction(drive.id, status)
      if (result.ok) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  function remove() {
    startTransition(async () => {
      const result = await deleteDriveAction(drive.id)
      if (result.ok) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-start gap-3 px-5 pt-5 pb-4">
        <EntityAvatar name={drive.companyName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{drive.companyName}</p>
          <h2 className="font-heading text-base leading-snug font-medium text-balance">
            {drive.title}
          </h2>
        </div>
        <span
          className={cn(
            'inline-flex h-6 shrink-0 items-center rounded-lg px-2.5 text-xs font-medium',
            statusMeta.className
          )}
        >
          {statusMeta.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 px-5 pb-4 text-sm sm:grid-cols-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">CTC</span>
          <span className="flex items-center gap-1 font-medium">
            <IndianRupeeIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {formatCtc(drive.ctcLpa)}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">Applicants</span>
          <span className="flex items-center gap-1 font-medium">
            <UsersIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {drive.applicantCount}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">Offers</span>
          <span className="font-medium">{drive.offeredCount}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">Deadline</span>
          <span className="flex items-center gap-1 font-medium">
            <CalendarClockIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {formatDate(drive.deadline)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 pb-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPinIcon className="size-3.5" aria-hidden="true" />
          {drive.jobLocation}
        </span>
        <span>Min CGPA {drive.minCgpa.toFixed(1)}</span>
        <span>Branches: {drive.eligibleBranches}</span>
        <span>{deadlineLabel(drive.deadline)}</span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 bg-surface-container-low/60 px-5 py-3">
        <LinkButton href={`/recruiter/drives/${drive.id}`} variant="tonal" size="sm">
          Review applicants
          <ArrowRightIcon data-icon="inline-end" />
        </LinkButton>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="sm" disabled={pending} aria-label="Drive actions" />
            }
          >
            {pending ? <Spinner /> : null}
            Manage
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 rounded-2xl p-2">
            <DropdownMenuGroup>
              {drive.status === 'OPEN' ? (
                <DropdownMenuItem
                  className="rounded-xl px-2 py-2"
                  onClick={() => changeStatus('CLOSED')}
                >
                  <XCircleIcon className="size-4" />
                  Close applications
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  className="rounded-xl px-2 py-2"
                  onClick={() => changeStatus('OPEN')}
                >
                  <RotateCcwIcon className="size-4" />
                  Reopen drive
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                variant="destructive"
                className="rounded-xl px-2 py-2"
                onClick={remove}
              >
                <Trash2Icon className="size-4" />
                Delete drive
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  )
}
