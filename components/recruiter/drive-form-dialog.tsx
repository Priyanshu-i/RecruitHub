'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlertIcon, PlusIcon, PencilIcon } from 'lucide-react'
import { createDriveAction, updateDriveAction } from '@/actions/drives'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { BRANCH_CODES } from '@/lib/constants'

export type DriveDefaults = {
  id: number
  title: string
  description: string
  ctcLpa: number
  minCgpa: number
  eligibleBranches: string
  jobLocation: string
  deadline: Date
}

function toLocalInput(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function defaultDeadline() {
  const date = new Date(Date.now() + 14 * 86_400_000)
  date.setHours(23, 59, 0, 0)
  return toLocalInput(date)
}

function selectedBranches(drive?: DriveDefaults) {
  if (!drive) return ['CSE', 'IT']
  if (drive.eligibleBranches.trim().toUpperCase() === 'ALL') return [...BRANCH_CODES]
  return drive.eligibleBranches.split(',').map((code) => code.trim().toUpperCase())
}

export function DriveFormDialog({ drive }: { drive?: DriveDefaults }) {
  const editing = Boolean(drive)
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [state, formAction, pending] = useActionState(
    editing ? updateDriveAction : createDriveAction,
    undefined
  )

  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message ?? 'Saved')
      setOpen(false)
      router.refresh()
    } else if (state?.error) {
      toast.error(state.error)
    }
  }, [state, router])

  const checked = selectedBranches(drive)

  return (
    <>
      {editing ? (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <PencilIcon data-icon="inline-start" />
          Edit drive
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          Post a drive
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit placement drive' : 'Post a placement drive'}</DialogTitle>
            <DialogDescription>
              Students only see this drive if their CGPA and branch meet your criteria.
            </DialogDescription>
          </DialogHeader>

          <form action={formAction} className="flex flex-col gap-5">
            {editing ? <input type="hidden" name="driveId" value={drive!.id} /> : null}

            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="title">Role title</FieldLabel>
                <Input
                  id="title"
                  name="title"
                  defaultValue={drive?.title}
                  required
                  placeholder="Software Development Engineer - I"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <Textarea
                  id="description"
                  name="description"
                  rows={4}
                  defaultValue={drive?.description}
                  required
                  placeholder="What the role involves, the team, and what you look for in candidates."
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="ctcLpa">CTC (LPA)</FieldLabel>
                  <Input
                    id="ctcLpa"
                    name="ctcLpa"
                    type="number"
                    step="0.1"
                    min={0}
                    defaultValue={drive?.ctcLpa}
                    required
                    placeholder="18"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="minCgpa">Minimum CGPA</FieldLabel>
                  <Input
                    id="minCgpa"
                    name="minCgpa"
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    defaultValue={drive?.minCgpa ?? 6}
                    required
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="jobLocation">Job location</FieldLabel>
                <Input
                  id="jobLocation"
                  name="jobLocation"
                  defaultValue={drive?.jobLocation}
                  required
                  placeholder="Bengaluru, Karnataka (Hybrid)"
                />
              </Field>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm font-medium">Eligible branches</legend>
                <div className="flex flex-wrap gap-2">
                  {BRANCH_CODES.map((code) => (
                    <label
                      key={code}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-outline-variant/70 bg-background px-3 py-2 text-sm transition-colors has-[:checked]:border-transparent has-[:checked]:bg-primary-container has-[:checked]:font-medium has-[:checked]:text-on-primary-container has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40 hover:bg-surface-container-high"
                    >
                      <input
                        type="checkbox"
                        name="branches"
                        value={code}
                        defaultChecked={checked.includes(code)}
                        className="sr-only"
                      />
                      {code}
                    </label>
                  ))}
                </div>
                <FieldDescription>Select every branch that may apply.</FieldDescription>
              </fieldset>

              <Field>
                <FieldLabel htmlFor="deadline">Application deadline</FieldLabel>
                <Input
                  id="deadline"
                  name="deadline"
                  type="datetime-local"
                  defaultValue={drive ? toLocalInput(new Date(drive.deadline)) : defaultDeadline()}
                  required
                />
              </Field>
            </FieldGroup>

            {state?.error ? (
              <Alert
                variant="destructive"
                className="rounded-2xl bg-error-container text-on-error-container"
              >
                <CircleAlertIcon />
                <AlertDescription className="text-on-error-container">{state.error}</AlertDescription>
              </Alert>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? <Spinner /> : null}
                {editing ? 'Save changes' : 'Publish drive'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
