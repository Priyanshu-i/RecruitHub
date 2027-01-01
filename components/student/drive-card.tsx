'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  CalendarClockIcon,
  CheckIcon,
  IndianRupeeIcon,
  MapPinIcon,
  UsersIcon,
} from 'lucide-react'
import { applyToDriveAction } from '@/actions/applications'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EntityAvatar, StatusBadge } from '@/components/shared'
import { DRIVE_STATUS_META } from '@/lib/constants'
import { deadlineLabel, formatCtc, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ApplicationStatus, DriveStatus } from '@/lib/db/schema'

export type DriveCardData = {
  id: number
  companyName: string
  title: string
  description: string
  ctcLpa: number
  minCgpa: number
  eligibleBranches: string
  jobLocation: string
  deadline: Date
  status: DriveStatus
  applicantCount: number
  myApplicationStatus: ApplicationStatus | null
  eligibility: { eligible: boolean; reasons: string[] }
}

function MetaChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-lg bg-surface-container px-2.5 py-1 text-xs text-foreground/80">
      {children}
    </span>
  )
}

function DriveFacts({ drive }: { drive: DriveCardData }) {
  return (
    <dl className="grid grid-cols-2 gap-3 text-sm">
      <div className="flex flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">CTC</dt>
        <dd className="flex items-center gap-1 font-medium">
          <IndianRupeeIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {formatCtc(drive.ctcLpa)}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">Location</dt>
        <dd className="flex items-start gap-1 font-medium">
          <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="line-clamp-1">{drive.jobLocation}</span>
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">Apply by</dt>
        <dd className="flex items-center gap-1 font-medium">
          <CalendarClockIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {formatDate(drive.deadline)}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">Applicants</dt>
        <dd className="flex items-center gap-1 font-medium">
          <UsersIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {drive.applicantCount}
        </dd>
      </div>
    </dl>
  )
}

export function DriveCard({ drive }: { drive: DriveCardData }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const applied = drive.myApplicationStatus

  function apply() {
    startTransition(async () => {
      const result = await applyToDriveAction(drive.id)
      if (result.ok) {
        toast.success(result.message)
        setOpen(false)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  const canApply = !applied && drive.eligibility.eligible

  return (
    <>
      <Card className="gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md">
        <div className="flex items-start gap-3 px-5 pt-5 pb-4">
          <EntityAvatar name={drive.companyName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">{drive.companyName}</p>
            <h3 className="font-heading text-base leading-snug font-medium text-balance">
              {drive.title}
            </h3>
          </div>
          {applied ? (
            <StatusBadge status={applied} />
          ) : drive.status !== 'OPEN' ? (
            <span
              className={cn(
                'inline-flex h-6 items-center rounded-lg px-2.5 text-xs font-medium',
                DRIVE_STATUS_META[drive.status].className
              )}
            >
              {DRIVE_STATUS_META[drive.status].label}
            </span>
          ) : drive.eligibility.eligible ? (
            <span className="inline-flex h-6 items-center gap-1 rounded-lg bg-success-container px-2.5 text-xs font-medium text-on-success-container">
              <CheckIcon className="size-3.5" aria-hidden="true" />
              Eligible
            </span>
          ) : (
            <span className="inline-flex h-6 items-center rounded-lg bg-surface-container-high px-2.5 text-xs font-medium text-muted-foreground">
              Not eligible
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-4 px-5 pb-4">
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {drive.description}
          </p>
          <DriveFacts drive={drive} />
          <div className="flex flex-wrap gap-1.5">
            <MetaChip>Min CGPA {drive.minCgpa.toFixed(1)}</MetaChip>
            <MetaChip>Branches: {drive.eligibleBranches}</MetaChip>
            <MetaChip>{deadlineLabel(drive.deadline)}</MetaChip>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-surface-container-low/60 px-5 py-3">
          <span className="min-w-0 truncate text-xs text-muted-foreground">
            {applied
              ? 'Application submitted'
              : drive.eligibility.eligible
                ? 'You meet every criterion'
                : drive.eligibility.reasons[0]}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
              Details
            </Button>
            {canApply ? (
              <Button size="sm" onClick={apply} disabled={pending}>
                {pending ? <Spinner /> : null}
                Apply
              </Button>
            ) : null}
          </div>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <div className="flex items-start gap-3">
              <EntityAvatar name={drive.companyName} className="size-12" />
              <div className="flex min-w-0 flex-col gap-1">
                <DialogTitle className="text-xl leading-snug">{drive.title}</DialogTitle>
                <DialogDescription>
                  {drive.companyName} · {drive.jobLocation}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <p className="text-sm leading-relaxed text-pretty text-foreground/90">
            {drive.description}
          </p>

          <DriveFacts drive={drive} />

          <div className="flex flex-col gap-2 rounded-2xl bg-surface-container-low p-4">
            <h3 className="text-sm font-medium">Eligibility</h3>
            {drive.eligibility.eligible ? (
              <p className="flex items-start gap-2 text-sm text-on-success-container">
                <CheckIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                You meet the CGPA and branch criteria for this drive.
              </p>
            ) : (
              <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                {drive.eligibility.reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-outline" aria-hidden="true" />
                    {reason}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground">
              Required: CGPA {drive.minCgpa.toFixed(1)}+ · Branches {drive.eligibleBranches} · Apply by{' '}
              {formatDate(drive.deadline)}
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
            {applied ? (
              <StatusBadge status={applied} className="h-10 px-3.5 text-sm" />
            ) : canApply ? (
              <Button onClick={apply} disabled={pending}>
                {pending ? <Spinner /> : null}
                Apply now
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
