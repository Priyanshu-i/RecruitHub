import type { DriveStatus } from '@/lib/db/schema'

export type EligibilityDrive = {
  status: DriveStatus
  deadline: Date
  minCgpa: number
  eligibleBranches: string
}

export type EligibilityProfile = {
  cgpa: number
  branch: string
} | null

export type EligibilityResult = {
  eligible: boolean
  reasons: string[]
}

const BRANCH_ALIASES: Record<string, string> = {
  cse: 'computer',
  cs: 'computer',
  it: 'information',
  ece: 'electronic',
  eee: 'electrical',
  me: 'mechanical',
  ce: 'civil',
}

export function isBranchEligible(branch: string, eligibleBranches: string): boolean {
  if (!eligibleBranches || eligibleBranches.trim().toUpperCase() === 'ALL') return true

  const studentBranch = branch.toLowerCase()
  return eligibleBranches
    .toLowerCase()
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean)
    .some((code) => {
      if (studentBranch.includes(code)) return true
      const alias = BRANCH_ALIASES[code]
      return alias ? studentBranch.includes(alias) : false
    })
}

/**
 * Single source of truth for whether a student may apply to a drive.
 * Used by both the drive listing UI and the server-side apply action.
 */
export function checkEligibility(
  profile: EligibilityProfile,
  drive: EligibilityDrive& { deadline: Date | string },
  now: Date = new Date()
): EligibilityResult {
  const reasons: string[] = []

  if (!profile) {
    return { eligible: false, reasons: ['Complete your student profile to check eligibility.'] }
  }

  if (drive.status !== 'OPEN') {
    reasons.push(`Drive is ${drive.status.toLowerCase()}`)
  }

  const deadline = new Date(drive.deadline)
  if (deadline.getTime() < now.getTime()) {
    reasons.push('Application deadline has passed')
  }

  if (profile.cgpa < drive.minCgpa) {
    reasons.push(`CGPA ${profile.cgpa.toFixed(2)} is below the ${drive.minCgpa.toFixed(2)} cutoff`)
  }

  if (!isBranchEligible(profile.branch, drive.eligibleBranches)) {
    reasons.push(`Open to ${drive.eligibleBranches} branches only`)
  }

  return { eligible: reasons.length === 0, reasons }
}
