import type { Metadata } from 'next'
import { GraduationCapIcon, ShieldCheckIcon, SparklesIcon } from 'lucide-react'
import { requireUser } from '@/lib/auth/session'
import { getStudentProfile } from '@/lib/data/users'
import { listDrivesForStudent } from '@/lib/data/drives'
import { checkEligibility } from '@/lib/eligibility'
import { PageHeader } from '@/components/shared'
import { StudentProfileForm } from '@/components/student/profile-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = { title: 'Profile' }

export default async function StudentProfilePage() {
  const user = await requireUser(['STUDENT'])
  const [profile, drives] = await Promise.all([
    getStudentProfile(user.id),
    listDrivesForStudent(user.id),
  ])

  if (!profile) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Your profile" />
        <p className="text-sm text-muted-foreground">
          Your student profile could not be loaded. Please re-register or contact the placement
          office.
        </p>
      </div>
    )
  }

  const eligibleCount = drives.filter(
    (drive) => !drive.myApplicationStatus && checkEligibility(profile, drive).eligible
  ).length

  const skills = profile.skills
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Your profile"
        description="Your academic details drive eligibility checks across every placement drive."
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Academic details</CardTitle>
            <CardDescription>Recruiters see this information on your applications.</CardDescription>
          </CardHeader>
          <CardContent>
            <StudentProfileForm name={user.name} email={user.email} profile={profile} />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="bg-primary-container/50 ring-primary-container">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCapIcon className="size-5" aria-hidden="true" />
                Eligibility snapshot
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-4xl leading-none font-medium">
                  {profile.cgpa.toFixed(1)}
                </span>
                <span className="text-sm text-muted-foreground">CGPA</span>
              </div>
              <p className="text-sm leading-relaxed text-on-primary-container">
                You can currently apply to{' '}
                <span className="font-medium">{eligibleCount} open drives</span> based on your CGPA
                and {profile.branch} branch.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheckIcon className="size-4" aria-hidden="true" />
                Verified record
              </CardTitle>
              <CardDescription>
                Roll number {profile.rollNumber} · Graduating {profile.graduationYear}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <h3 className="flex items-center gap-2 text-sm font-medium">
                <SparklesIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                Skills on file
              </h3>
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
              ) : (
                <p className="text-sm text-muted-foreground">
                  Add a few skills so recruiters can shortlist you faster.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
