'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth/session'
import { getRecruiterProfile } from '@/lib/data/users'
import { createDrive, deleteDrive, getDriveById, updateDrive } from '@/lib/data/drives'
import type { DriveStatus } from '@/lib/db/schema'

export type ActionResult = { ok: boolean; message: string }

export type DriveFormState = { error?: string; ok?: boolean; message?: string } | undefined

function parseDriveForm(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const ctcLpa = Number.parseFloat(String(formData.get('ctcLpa') ?? ''))
  const minCgpa = Number.parseFloat(String(formData.get('minCgpa') ?? '6'))
  const eligibleBranches = formData.getAll('branches').map(String).filter(Boolean).join(',')
  const jobLocation = String(formData.get('jobLocation') ?? '').trim()
  const deadlineRaw = String(formData.get('deadline') ?? '')

  if (!title || title.length < 3) return { error: 'Enter a drive title.' } as const
  if (!description || description.length < 20) {
    return { error: 'Add a description of at least 20 characters.' } as const
  }
  if (!Number.isFinite(ctcLpa) || ctcLpa <= 0) return { error: 'Enter a valid CTC in LPA.' } as const
  if (!Number.isFinite(minCgpa) || minCgpa < 0 || minCgpa > 10) {
    return { error: 'Minimum CGPA must be between 0 and 10.' } as const
  }
  if (!eligibleBranches) return { error: 'Select at least one eligible branch.' } as const
  if (!jobLocation) return { error: 'Enter the job location.' } as const

  const deadline = new Date(deadlineRaw)
  if (Number.isNaN(deadline.getTime())) return { error: 'Choose an application deadline.' } as const

  return {
    value: {
      title,
      description,
      ctcLpa,
      minCgpa,
      eligibleBranches,
      jobLocation,
      deadline,
    },
  } as const
}

export async function createDriveAction(
  _prev: DriveFormState,
  formData: FormData
): Promise<DriveFormState> {
  const user = await requireUser(['RECRUITER'])
  const parsed = parseDriveForm(formData)
  if ('error' in parsed) return { error: parsed.error }

  const profile = await getRecruiterProfile(user.id)
  const companyName = profile?.companyName || user.name

  await createDrive(user.id, companyName, parsed.value)

  revalidatePath('/recruiter')
  revalidatePath('/student')
  return { ok: true, message: 'Drive posted successfully.' }
}

export async function updateDriveAction(
  _prev: DriveFormState,
  formData: FormData
): Promise<DriveFormState> {
  const user = await requireUser(['RECRUITER', 'TPO_ADMIN'])
  const id = Number(formData.get('driveId'))
  const drive = await getDriveById(id)

  if (!drive) return { error: 'Drive not found.' }
  if (user.role === 'RECRUITER' && drive.recruiterId !== user.id) {
    return { error: 'You can only edit drives posted by your organisation.' }
  }

  const parsed = parseDriveForm(formData)
  if ('error' in parsed) return { error: parsed.error }

  await updateDrive(id, parsed.value)
  revalidatePath('/recruiter')
  revalidatePath(`/recruiter/drives/${id}`)
  revalidatePath('/student')
  return { ok: true, message: 'Drive updated.' }
}

export async function setDriveStatusAction(driveId: number, status: DriveStatus): Promise<ActionResult> {
  const user = await requireUser(['RECRUITER', 'TPO_ADMIN'])
  const drive = await getDriveById(driveId)

  if (!drive) return { ok: false, message: 'Drive not found.' }
  if (user.role === 'RECRUITER' && drive.recruiterId !== user.id) {
    return { ok: false, message: 'You can only manage drives posted by your organisation.' }
  }

  await updateDrive(driveId, { status })
  revalidatePath('/recruiter')
  revalidatePath(`/recruiter/drives/${driveId}`)
  revalidatePath('/student')
  revalidatePath('/admin/drives')
  return { ok: true, message: `Drive marked as ${status.toLowerCase()}.` }
}

export async function deleteDriveAction(driveId: number): Promise<ActionResult> {
  const user = await requireUser(['RECRUITER', 'TPO_ADMIN'])
  const drive = await getDriveById(driveId)

  if (!drive) return { ok: false, message: 'Drive not found.' }
  if (user.role === 'RECRUITER' && drive.recruiterId !== user.id) {
    return { ok: false, message: 'You can only delete drives posted by your organisation.' }
  }

  await deleteDrive(driveId)
  revalidatePath('/recruiter')
  revalidatePath('/admin/drives')
  return { ok: true, message: 'Drive deleted.' }
}
