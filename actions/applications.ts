'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth/session'
import { getDriveById } from '@/lib/data/drives'
import { getStudentProfile } from '@/lib/data/users'
import {
  createApplication,
  findApplication,
  getApplicationById,
  updateApplication,
} from '@/lib/data/applications'
import { checkEligibility } from '@/lib/eligibility'
import { APPLICATION_STATUSES } from '@/lib/constants'
import type { ApplicationStatus } from '@/lib/db/schema'
import type { ActionResult } from './drives'

export async function applyToDriveAction(driveId: number): Promise<ActionResult> {
  const user = await requireUser(['STUDENT'])

  const drive = await getDriveById(driveId)
  if (!drive) return { ok: false, message: 'Placement drive not found.' }

  const existing = await findApplication(driveId, user.id)
  if (existing) return { ok: false, message: 'You have already applied to this drive.' }

  const profile = await getStudentProfile(user.id)
  if (!profile) {
    return { ok: false, message: 'Complete your student profile before applying.' }
  }

  const eligibility = checkEligibility(
    { cgpa: profile.cgpa, branch: profile.branch },
    drive
  )
  if (!eligibility.eligible) {
    return { ok: false, message: `Not eligible: ${eligibility.reasons.join('; ')}.` }
  }

  try {
    await createApplication(driveId, user.id)
  } catch {
    return { ok: false, message: 'You have already applied to this drive.' }
  }

  revalidatePath('/student')
  revalidatePath('/student/applications')
  revalidatePath('/recruiter')
  revalidatePath('/admin')
  return { ok: true, message: `Applied to ${drive.companyName} — ${drive.title}.` }
}

export async function updateApplicationStatusAction(
  applicationId: number,
  status: ApplicationStatus,
  feedback: string
): Promise<ActionResult> {
  const user = await requireUser(['RECRUITER', 'TPO_ADMIN'])

  if (!APPLICATION_STATUSES.includes(status)) {
    return { ok: false, message: 'Unknown application status.' }
  }

  const application = await getApplicationById(applicationId)
  if (!application) return { ok: false, message: 'Application not found.' }

  const drive = await getDriveById(application.driveId)
  if (!drive) return { ok: false, message: 'Drive not found.' }
  if (user.role === 'RECRUITER' && drive.recruiterId !== user.id) {
    return { ok: false, message: 'You can only review applicants for your own drives.' }
  }

  await updateApplication(applicationId, {
    status,
    feedback: feedback.trim().slice(0, 1000),
  })

  revalidatePath(`/recruiter/drives/${application.driveId}`)
  revalidatePath('/recruiter')
  revalidatePath('/admin')
  revalidatePath('/admin/applications')
  revalidatePath('/student/applications')
  return { ok: true, message: `Applicant marked as ${status.toLowerCase()}.` }
}
