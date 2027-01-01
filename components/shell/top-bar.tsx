'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { SearchIcon, LogOutIcon, UserRoundIcon } from 'lucide-react'
import { logoutAction } from '@/actions/auth'
import { initials } from '@/lib/format'
import type { Role } from '@/lib/db/schema'
import { BrandMark, BrandWordmark } from './brand'
import { PROFILE_HREF_BY_ROLE, ROLE_LABEL, SEARCH_BY_ROLE } from './nav-config'

type TopBarUser = { name: string; email: string; role: Role }

function SearchPill({ action, placeholder }: { action: string; placeholder: string }) {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') ?? ''

  return (
    <form
      action={action}
      method="get"
      role="search"
      className="hidden min-w-0 flex-1 md:flex md:max-w-xl"
    >
      <label htmlFor="app-search" className="sr-only">
        Search
      </label>
      <div className="relative w-full">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          key={query}
          id="app-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={placeholder}
          className="h-11 w-full rounded-full border border-transparent bg-surface-container pr-4 pl-12 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:bg-card focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </div>
    </form>
  )
}

export function TopBar({ user }: { user: TopBarUser }) {
  const search = SEARCH_BY_ROLE[user.role]
  const profileHref = PROFILE_HREF_BY_ROLE[user.role]

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/60 bg-background/90 px-4 backdrop-blur md:px-8">
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40 lg:hidden"
      >
        <BrandMark className="size-8 rounded-lg" />
        <BrandWordmark className="hidden sm:inline" />
      </Link>

      <Suspense fallback={<div className="hidden h-11 flex-1 md:block" />}>
        <SearchPill action={search.action} placeholder={search.placeholder} />
      </Suspense>

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden rounded-full bg-surface-container px-3 py-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
          {ROLE_LABEL[user.role]}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Account menu"
                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
              />
            }
          >
            <Avatar className="size-9">
              <AvatarFallback className="bg-primary-container text-sm font-medium text-on-primary-container">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-2">
                <span className="block truncate text-sm font-medium text-foreground">
                  {user.name}
                </span>
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href={profileHref} />}
              className="rounded-xl px-2 py-2"
            >
              <UserRoundIcon className="size-4" />
              {user.role === 'RECRUITER' ? 'Company profile' : 'Profile'}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              className="rounded-xl px-2 py-2"
              onClick={() => logoutAction()}
            >
              <LogOutIcon className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
