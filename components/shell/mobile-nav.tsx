'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { NAV_BY_ROLE } from './nav-config'
import type { Role } from '@/lib/db/schema'

export function MobileNav({ role }: { role: Role }) {
  const pathname = usePathname()
  const items = NAV_BY_ROLE[role]

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 py-1.5">
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className="flex min-w-16 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-1 text-[11px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <span
                className={cn(
                  'grid h-8 w-12 place-items-center rounded-full transition-colors',
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-muted-foreground'
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className={active ? 'font-medium text-foreground' : 'text-muted-foreground'}>
                {item.shortLabel}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
