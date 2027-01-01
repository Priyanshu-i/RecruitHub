import { GraduationCapIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground',
        className
      )}
      aria-hidden="true"
    >
      <GraduationCapIcon className="size-5" />
    </span>
  )
}

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span className={cn('text-lg leading-none font-medium tracking-tight', className)}>
      Recruit<span className="text-primary">Hub</span>
    </span>
  )
}
