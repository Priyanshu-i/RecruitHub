'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { BrandMark, BrandWordmark } from './brand'
import { NAV_BY_ROLE } from './nav-config'
import type { Role } from '@/lib/db/schema'

export function SideNav({ role }: { role: Role }) {
  const pathname = usePathname()
  const items = NAV_BY_ROLE[role]

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border/70 bg-background px-3 pt-5 pb-6 lg:flex">
      <Link
        href="/"
        className="flex items-center gap-3 rounded-full px-3 py-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <BrandMark />
        <BrandWordmark />
      </Link>
      <p className="px-6 pt-2 pb-5 text-xs text-muted-foreground">Campus placement portal</p>

      <nav aria-label="Primary" className="flex flex-col gap-1">
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-11 items-center gap-3 rounded-full px-4 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
                active
                  ? 'bg-primary-container font-medium text-on-primary-container'
                  : 'text-foreground/80 hover:bg-surface-container-high'
              )}
            >
              <Icon className="size-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto rounded-2xl bg-surface-container-low p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Every drive, application and placement record here is stored in Postgres and updates live.
        </p>
      </div>
    </aside>
  )
}
