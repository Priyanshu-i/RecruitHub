import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSessionUser, homeFor } from '@/lib/auth/session'
import { AuthLayout } from '@/components/auth/auth-layout'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const user = await getSessionUser()
  if (user) redirect(homeFor(user.role))

  const { error } = await searchParams

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your campus account, or pick a demo profile to explore RecruitHub."
    >
      <LoginForm demoError={error === 'demo'} />
    </AuthLayout>
  )
}
