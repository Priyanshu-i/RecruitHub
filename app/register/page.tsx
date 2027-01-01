import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSessionUser, homeFor } from '@/lib/auth/session'
import { AuthLayout } from '@/components/auth/auth-layout'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata: Metadata = { title: 'Create account' }

export default async function RegisterPage() {
  const user = await getSessionUser()
  if (user) redirect(homeFor(user.role))

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Students and recruiters can join in under a minute. Placement officers are provisioned by the institute."
    >
      <RegisterForm />
    </AuthLayout>
  )
}
