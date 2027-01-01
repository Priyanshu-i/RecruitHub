'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { CircleAlertIcon } from 'lucide-react'
import { loginAction } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { DemoAccounts } from './demo-accounts'

export function LoginForm({ demoError }: { demoError?: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, undefined)

  return (
    <div className="flex flex-col gap-7">
      <form action={formAction} className="flex flex-col gap-5">
        <FieldGroup className="gap-4">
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
              autoComplete="current-password"
              required
              placeholder="••••••••"
            />
          </Field>
        </FieldGroup>

        {state?.error ? (
          <Alert variant="destructive" className="rounded-2xl bg-error-container text-on-error-container">
            <CircleAlertIcon />
            <AlertDescription className="text-on-error-container">{state.error}</AlertDescription>
          </Alert>
        ) : null}

        {!state?.error && demoError ? (
          <Alert variant="destructive" className="rounded-2xl bg-error-container text-on-error-container">
            <CircleAlertIcon />
            <AlertDescription className="text-on-error-container">
              That demo account is unavailable. Try signing in manually.
            </AlertDescription>
          </Alert>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Spinner /> : null}
          Sign in
        </Button>
      </form>

      <DemoAccounts />

      <p className="text-center text-sm text-muted-foreground">
        New to RecruitHub?{' '}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
