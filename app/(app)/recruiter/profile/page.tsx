import type { Metadata } from 'next'
import { Building2Icon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { getRecruiterProfile } from '@/lib/data/users'
import { PageHeader } from '@/components/shared'
import { RecruiterProfileForm } from '@/components/recruiter/recruiter-profile-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = { title: 'Company profile' }

export default async function RecruiterProfilePage() {
  const user = await requireUser(['RECRUITER'])
  const profile = await getRecruiterProfile(user.id)

  if (!profile) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Company profile" />
        <p className="text-sm text-muted-foreground">Your recruiter profile could not be loaded.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Company profile"
        description="This information is shown on every drive you publish."
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Organisation details</CardTitle>
            <CardDescription>Keep this fresh so students know who is hiring.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecruiterProfileForm name={user.name} email={user.email} profile={profile} />
          </CardContent>
        </Card>

        <Card className="bg-primary-container/50 ring-primary-container">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2Icon className="size-5" aria-hidden="true" />
              Why it matters
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm leading-relaxed text-on-primary-container">
            <p>
              Students see your company name, industry and designation on each drive card and in the
              placement office reports.
            </p>
            <p>
              The company name is copied onto new drives automatically — existing drives keep the
              name they were published with.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
