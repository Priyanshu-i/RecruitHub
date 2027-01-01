import { CheckIcon, IndianRupeeIcon, MapPinIcon, MessageSquareQuoteIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { EntityAvatar, StatusBadge } from '@/components/shared'
import { APPLICATION_STATUS_META } from '@/lib/constants'
import { formatCtc, formatDate, formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ApplicationStatus } from '@/lib/db/schema'
import type { StudentApplicationItem } from '@/lib/data/applications'

const PIPELINE_STEPS: { status: ApplicationStatus; label: string }[] = [
  { status: 'APPLIED', label: 'Applied' },
  { status: 'SHORTLISTED', label: 'Shortlisted' },
  { status: 'INTERVIEW', label: 'Interview' },
  { status: 'OFFERED', label: 'Offered' },
]

function Pipeline({ status }: { status: ApplicationStatus }) {
  if (status === 'REJECTED') {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-error-container px-3.5 py-2.5 text-sm text-on-error-container">
        <span className="size-2 rounded-full bg-destructive" aria-hidden="true" />
        Not selected for this drive
      </div>
    )
  }

  const currentIndex = PIPELINE_STEPS.findIndex((step) => step.status === status)

  return (
    <ol className="flex items-center" aria-label="Application progress">
      {PIPELINE_STEPS.map((step, index) => {
        const done = index <= currentIndex
        return (
          <li
            key={step.status}
            className={cn('flex items-center', index === PIPELINE_STEPS.length - 1 ? 'flex-none' : 'flex-1')}
          >
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-medium',
                  done
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-outline-variant bg-card text-muted-foreground'
                )}
                aria-hidden="true"
              >
                {done ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-xs whitespace-nowrap',
                  done ? 'font-medium text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </span>
            {index < PIPELINE_STEPS.length - 1 ? (
              <span
                className={cn(
                  'mx-2 h-0.5 flex-1 rounded-full',
                  index < currentIndex ? 'bg-primary' : 'bg-outline-variant/60'
                )}
                aria-hidden="true"
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}

export function ApplicationCard({ application }: { application: StudentApplicationItem }) {
  const feedback = application.feedback?.trim()

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap items-start gap-3 px-5 pt-5 pb-4">
        <EntityAvatar name={application.companyName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{application.companyName}</p>
          <h2 className="font-heading text-base leading-snug font-medium text-balance">
            {application.driveTitle}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <IndianRupeeIcon className="size-3.5" aria-hidden="true" />
              {formatCtc(application.ctcLpa)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="size-3.5" aria-hidden="true" />
              {application.jobLocation}
            </span>
            <span>Applied {formatDate(application.appliedAt)}</span>
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="px-5 pb-5">
        <Pipeline status={application.status} />
      </div>

      {feedback ? (
        <div className="flex items-start gap-2.5 border-t border-border/70 bg-surface-container-low/60 px-5 py-4">
          <MessageSquareQuoteIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-muted-foreground">
              Recruiter note · updated {formatDateTime(application.updatedAt)}
            </p>
            <p className="text-sm leading-relaxed text-pretty text-foreground/90">{feedback}</p>
          </div>
        </div>
      ) : null}

      <span className="sr-only">Current status: {APPLICATION_STATUS_META[application.status].label}</span>
    </Card>
  )
}
