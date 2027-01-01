'use client'

import { useActionState } from 'react'
import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react'
import { updateRecruiterProfileAction } from '@/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import type { RecruiterProfile } from '@/lib/db/schema'

export function RecruiterProfileForm({
  name,
  email,
  profile,
}: {
  name: string
  email: string
  profile: RecruiterProfile
}) {
  const [state, formAction, pending] = useActionState(updateRecruiterProfileAction, undefined)

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="name">Your name</FieldLabel>
          <Input id="name" name="name" defaultValue={name} required />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Work email</FieldLabel>
          <Input id="email" defaultValue={email} disabled readOnly />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="companyName">Company</FieldLabel>
            <Input id="companyName" name="companyName" defaultValue={profile.companyName} required />
          </Field>
          <Field>
            <FieldLabel htmlFor="designation">Designation</FieldLabel>
            <Input id="designation" name="designation" defaultValue={profile.designation} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="industry">Industry</FieldLabel>
            <Input id="industry" name="industry" defaultValue={profile.industry} />
          </Field>
          <Field>
            <FieldLabel htmlFor="companyWebsite">Website</FieldLabel>
            <Input id="companyWebsite" name="companyWebsite" defaultValue={profile.companyWebsite} />
          </Field>
        </div>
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

      {state?.ok ? (
        <Alert className="rounded-2xl border-transparent bg-success-container text-on-success-container">
          <CircleCheckIcon />
          <AlertDescription className="text-on-success-container">{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : null}
          Save changes
        </Button>
      </div>
    </form>
  )
}
