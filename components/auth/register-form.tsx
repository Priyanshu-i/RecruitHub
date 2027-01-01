'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Building2Icon, CircleAlertIcon, GraduationCapIcon } from 'lucide-react'
import { registerAction } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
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
import { cn } from '@/lib/utils'

type Role = 'STUDENT' | 'RECRUITER'

const ROLE_OPTIONS: { value: Role; title: string; description: string; icon: typeof GraduationCapIcon }[] = [
  {
    value: 'STUDENT',
    title: 'Student',
    description: 'Apply to placement drives',
    icon: GraduationCapIcon,
  },
  {
    value: 'RECRUITER',
    title: 'Recruiter',
    description: 'Post drives and hire',
    icon: Building2Icon,
  },
]

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, undefined)
  const [role, setRole] = useState<Role>('STUDENT')

  return (
    <div className="flex flex-col gap-6">
      <form action={formAction} className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((option) => {
              const active = role === option.value
              return (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer flex-col gap-1 rounded-2xl border p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40',
                    active
                      ? 'border-primary/40 bg-primary-container/70 text-on-primary-container'
                      : 'border-border hover:bg-surface-container-low'
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={active}
                    onChange={() => setRole(option.value)}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <option.icon className="size-4" aria-hidden="true" />
                    {option.title}
                  </span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {option.description}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input id="name" name="name" autoComplete="name" required placeholder="Alice Chen" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@college.edu"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                placeholder="Min. 6 characters"
              />
            </Field>
          </div>

          {role === 'STUDENT' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="rollNumber">Roll number</FieldLabel>
                  <Input id="rollNumber" name="rollNumber" required placeholder="CS22B104" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="graduationYear">Graduation year</FieldLabel>
                  <Input
                    id="graduationYear"
                    name="graduationYear"
                    type="number"
                    min={2020}
                    max={2040}
                    defaultValue={2027}
                    required
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="branch">Branch</FieldLabel>
                  <Select name="branch" defaultValue={BRANCHES[0]}>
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
                    defaultValue={8}
                    required
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="skills">Skills</FieldLabel>
                <Input id="skills" name="skills" placeholder="React, Python, SQL" />
                <FieldDescription>Comma separated — shown to recruiters.</FieldDescription>
              </Field>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="companyName">Company</FieldLabel>
                  <Input id="companyName" name="companyName" required placeholder="Acme Corp" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="designation">Designation</FieldLabel>
                  <Input id="designation" name="designation" placeholder="Campus Lead" />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="industry">Industry</FieldLabel>
                  <Input id="industry" name="industry" placeholder="Technology" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="companyWebsite">Website</FieldLabel>
                  <Input id="companyWebsite" name="companyWebsite" placeholder="https://" />
                </Field>
              </div>
            </>
          )}
        </FieldGroup>

        {state?.error ? (
          <Alert variant="destructive" className="rounded-2xl bg-error-container text-on-error-container">
            <CircleAlertIcon />
            <AlertDescription className="text-on-error-container">{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Spinner /> : null}
          Create {role === 'STUDENT' ? 'student' : 'recruiter'} account
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
