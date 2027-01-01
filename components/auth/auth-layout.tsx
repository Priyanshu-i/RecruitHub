import Link from 'next/link'
import { BriefcaseIcon, ClipboardListIcon, LineChartIcon } from 'lucide-react'
import { BrandMark, BrandWordmark } from '@/components/shell/brand'

const HIGHLIGHTS = [
  {
    icon: BriefcaseIcon,
    title: 'Eligibility, sorted automatically',
    body: 'Drives are matched to your CGPA and branch the moment they are posted.',
  },
  {
    icon: ClipboardListIcon,
    title: 'Every stage in one place',
    body: 'Track Applied, Shortlisted, Interview and Offered without chasing emails.',
  },
  {
    icon: LineChartIcon,
    title: 'Live placement analytics',
    body: 'The placement office sees offers, branches and CTC trends as they happen.',
  },
]

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between gap-10 border-r border-border/70 bg-surface-container-low px-12 py-12 lg:flex">
        <Link
          href="/"
          className="flex w-fit items-center gap-3 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <BrandMark />
          <BrandWordmark />
        </Link>

        <div className="flex max-w-md flex-col gap-6">
          <h2 className="font-heading text-4xl leading-[1.15] font-medium tracking-tight text-balance">
            Campus placements, all in one calm place.
          </h2>
          <p className="text-base leading-relaxed text-pretty text-muted-foreground">
            RecruitHub connects students, recruiters and the placement office with one shared view
            of every drive and application.
          </p>

          <ul className="flex flex-col gap-5 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary-container text-on-primary-container">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Demo profiles are included — pick one on the sign-in screen to explore each role.
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center px-5 py-10 md:px-10">
        <div className="flex w-full max-w-md flex-col gap-8">
          <Link
            href="/"
            className="flex w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40 lg:hidden"
          >
            <BrandMark />
            <BrandWordmark />
          </Link>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-heading text-3xl font-medium tracking-tight text-balance">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>
    </div>
  )
}
