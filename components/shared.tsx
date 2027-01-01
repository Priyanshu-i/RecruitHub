import Link from 'next/link'
import { SearchIcon, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { APPLICATION_STATUS_META } from '@/lib/constants'
import { buttonVariants } from '@/components/ui/button'
import type { VariantProps } from 'class-variance-authority'
import type { ApplicationStatus } from '@/lib/db/schema'

/**
 * A real anchor styled as a Material 3 button — keeps link semantics for
 * navigation instead of nesting a link inside a button role.
 */
export function LinkButton({
  href,
  variant = 'default',
  size = 'default',
  className,
  children,
}: {
  href: string
  className?: string
  children: React.ReactNode
} & VariantProps<typeof buttonVariants>) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant, size }), className)}>
      {children}
    </Link>
  )
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-2xl font-medium tracking-tight text-balance md:text-[28px]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  )
}

export function SearchField({
  action,
  placeholder,
  defaultValue,
  extras,
  className,
}: {
  action: string
  placeholder: string
  defaultValue?: string
  extras?: Record<string, string>
  className?: string
}) {
  return (
    <form
      action={action}
      method="get"
      role="search"
      className={cn('md:hidden', className)}
    >
      <label htmlFor="page-search" className="sr-only">
        Search
      </label>
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          key={defaultValue}
          id="page-search"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="h-12 rounded-full border-transparent bg-surface-container pl-12 text-base shadow-none focus-visible:bg-card"
        />
      </div>
      {extras
        ? Object.entries(extras).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))
        : null}
    </form>
  )
}

const AVATAR_TONES = [
  'bg-primary-container text-on-primary-container',
  'bg-success-container text-on-success-container',
  'bg-warning-container text-on-warning-container',
  'bg-surface-container-highest text-foreground',
]

function toneFor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

export function EntityAvatar({
  name,
  variant = 'company',
  className,
}: {
  name: string
  variant?: 'company' | 'person'
  className?: string
}) {
  const label =
    variant === 'company'
      ? name.trim().charAt(0).toUpperCase()
      : name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part.charAt(0).toUpperCase())
          .join('')

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full text-sm font-medium',
        toneFor(name),
        className
      )}
    >
      {label || '?'}
    </span>
  )
}

export function StatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus
  className?: string
}) {
  const meta = APPLICATION_STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap',
        meta.className,
        className
      )}
    >
      <span className={cn('size-1.5 rounded-full', meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: {
  label: string
  value: React.ReactNode
  hint?: string
  icon: LucideIcon
  className?: string
}) {
  return (
    <Card className={cn('gap-2 py-5', className)}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm text-muted-foreground">{label}</span>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-container text-on-primary-container">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        </div>
        <div className="font-heading text-3xl leading-none font-medium tracking-tight">{value}</div>
        {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  )
}

export function FilterChip({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
        active
          ? 'border-transparent bg-primary-container font-medium text-on-primary-container'
          : 'border-outline-variant/70 bg-background text-foreground/80 hover:bg-surface-container-high'
      )}
    >
      {children}
    </Link>
  )
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex w-fit items-center gap-1.5 rounded-full py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
    </Link>
  )
}
