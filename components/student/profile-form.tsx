'use client'

import { useActionState } from 'react'
import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react'
import { updateStudentProfileAction } from '@/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { BRANCHES } from '@/lib/constants'
import type { StudentProfile } from '@/lib/db/schema'

export function StudentProfileForm({
  name,
  email,
  profile,
}: {
  name: string
  email: string
  profile: StudentProfile
}) {
  const [state, formAction, pending] = useActionState(updateStudentProfileAction, undefined)

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input id="name" name="name" defaultValue={name} required />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">College email</FieldLabel>
          <Input id="email" defaultValue={email} disabled readOnly />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="rollNumber">Roll number</FieldLabel>
            <Input id="rollNumber" name="rollNumber" defaultValue={profile.rollNumber} required />
          </Field>
          <Field>
            <FieldLabel htmlFor="graduationYear">Graduation year</FieldLabel>
            <Input
              id="graduationYear"
              name="graduationYear"
              type="number"
              min={2020}
              max={2040}
              defaultValue={profile.graduationYear}
              required
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="branch">Branch</FieldLabel>
            <Select name="branch" defaultValue={profile.branch}>
              <SelectTrigger id="branch" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {BRANCHES.map((branch) => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="cgpa">CGPA</FieldLabel>
            <Input
              id="cgpa"
              name="cgpa"
              type="number"
              step="0.01"
              min={0}
              max={10}
              defaultValue={profile.cgpa}
              required
            />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="skills">Skills</FieldLabel>
          <Input id="skills" name="skills" defaultValue={profile.skills} placeholder="React, Python, SQL" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="phone">Phone</FieldLabel>
            <Input id="phone" name="phone" defaultValue={profile.phone} placeholder="+91 98765 43210" />
          </Field>
          <Field>
            <FieldLabel htmlFor="resumeUrl">Résumé link</FieldLabel>
            <Input
              id="resumeUrl"
              name="resumeUrl"
              defaultValue={profile.resumeUrl}
              placeholder="https://"
            />
          </Field>
        </div>
      </FieldGroup>

      {state?.error ? (
        <Alert variant="destructive" className="rounded-2xl bg-error-container text-on-error-container">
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
