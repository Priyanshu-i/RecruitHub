import type { Role } from '@/lib/db/schema'
import {
  BriefcaseIcon,
  Building2Icon,
  ClipboardListIcon,
  GraduationCapIcon,
  LayoutDashboardIcon,
  UserRoundIcon,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  href: string
  label: string
  shortLabel: string
  icon: LucideIcon
  exact?: boolean
}

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  STUDENT: [
    { href: '/student', label: 'Find drives', shortLabel: 'Drives', icon: BriefcaseIcon, exact: true },
    { href: '/student/applications', label: 'My applications', shortLabel: 'Applied', icon: ClipboardListIcon },
    { href: '/student/profile', label: 'Profile', shortLabel: 'Profile', icon: UserRoundIcon },
  ],
  RECRUITER: [
    { href: '/recruiter', label: 'My drives', shortLabel: 'Drives', icon: BriefcaseIcon, exact: true },
    { href: '/recruiter/profile', label: 'Company profile', shortLabel: 'Company', icon: Building2Icon },
  ],
  TPO_ADMIN: [
    { href: '/admin', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboardIcon, exact: true },
    { href: '/admin/students', label: 'Students', shortLabel: 'Students', icon: GraduationCapIcon },
    { href: '/admin/drives', label: 'Drives', shortLabel: 'Drives', icon: BriefcaseIcon },
    { href: '/admin/applications', label: 'Applications', shortLabel: 'Apps', icon: ClipboardListIcon },
  ],
}

export const ROLE_LABEL: Record<Role, string> = {
  STUDENT: 'Student',
  RECRUITER: 'Recruiter',
  TPO_ADMIN: 'Placement officer',
}

export const SEARCH_BY_ROLE: Record<Role, { action: string; placeholder: string }> = {
  STUDENT: { action: '/student', placeholder: 'Search drives, companies, locations' },
  RECRUITER: { action: '/recruiter', placeholder: 'Search your drives' },
  TPO_ADMIN: { action: '/admin/students', placeholder: 'Search students' },
}

export const PROFILE_HREF_BY_ROLE: Record<Role, string> = {
  STUDENT: '/student/profile',
  RECRUITER: '/recruiter/profile',
  TPO_ADMIN: '/admin',
}
