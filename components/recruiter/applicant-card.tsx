'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { FileTextIcon, MailIcon, PhoneIcon, SaveIcon } from 'lucide-react'
import { updateApplicationStatusAction } from '@/actions/applications'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { EntityAvatar } from '@/components/shared'
import { APPLICATION_STATUSES, APPLICATION_STATUS_META } from '@/lib/constants'
import { formatDate } from '@/lib/format'
import type { ApplicationStatus } from '@/lib/db/schema'

export type ApplicantData = {
  id: number
  status: ApplicationStatus
  feedback: string
  appliedAt: Date
  updatedAt: Date
  studentName: string
  studentEmail: string
  rollNumber: string
  branch: string
  cgpa: number
  graduationYear: number
  skills: string
  phone: string
  resumeUrl: string
}

const STATUS_ITEMS: Record<string, string> = Object.fromEntries(
  APPLICATION_STATUSES.map((status) => [status, APPLICATION_STATUS_META[status].label])
)

export function ApplicantCard({ applicant }: { applicant: ApplicantData }) {
  const router = useRouter()
  const [status, setStatus] = useState<ApplicationStatus>(applicant.status)
  const [feedback, setFeedback] = useState(applicant.feedback ?? '')
  const [pending, startTransition] = useTransition()

  const dirty = status !== applicant.status || feedback !== (applicant.feedback ?? '')
  const skills = applicant.skills
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean)

  function save() {
    startTransition(async () => {
      const result = await updateApplicationStatusAction(applicant.id, status, feedback)
      if (result.ok) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <EntityAvatar name={applicant.studentName} variant="person" />
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-heading text-base leading-snug font-medium">
                {applicant.studentName}
              </h3>
              <p className="text-xs text-muted-foreground">
                {applicant.rollNumber} · {applicant.branch} · Graduating {applicant.graduationYear}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-lg bg-primary-container px-2.5 py-1 font-medium text-on-primary-container">
                CGPA {applicant.cgpa.toFixed(2)}
              </span>
              <a
                href={`mailto:${applicant.studentEmail}`}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <MailIcon className="size-3.5" aria-hidden="true" />
                {applicant.studentEmail}
              </a>
              {applicant.phone ? (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <PhoneIcon className="size-3.5" aria-hidden="true" />
                  {applicant.phone}
                </span>
              ) : null}
              {applicant.resumeUrl ? (
                <a
                  href={applicant.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <FileTextIcon className="size-3.5" aria-hidden="true" />
                  Résumé
                </a>
              ) : null}
            </div>

            {skills.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-lg bg-surface-container px-2.5 py-1 text-xs text-foreground/80"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            ) : null}

            <p className="text-xs text-muted-foreground">
              Applied {formatDate(applicant.appliedAt)} · last updated {formatDate(applicant.updatedAt)}
            </p>
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2.5 lg:w-80">
          <label className="sr-only" htmlFor={`status-${applicant.id}`}>
            Application status for {applicant.studentName}
          </label>
          <Select
            items={STATUS_ITEMS}
            value={status}
            onValueChange={(value) => setStatus(value as ApplicationStatus)}
          >
            <SelectTrigger id={`status-${applicant.id}`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {APPLICATION_STATUSES.map((option) => (
                  <SelectItem key={option} value={option}>
                    {APPLICATION_STATUS_META[option].label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <label className="sr-only" htmlFor={`feedback-${applicant.id}`}>
            Feedback for {applicant.studentName}
          </label>
          <Textarea
            id={`feedback-${applicant.id}`}
            rows={2}
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            placeholder="Share a short note with the student (optional)"
          />

          <Button size="sm" onClick={save} disabled={pending || !dirty}>
            {pending ? <Spinner /> : <SaveIcon data-icon="inline-start" />}
            Save update
          </Button>
        </div>
      </div>
    </Card>
  )
}
