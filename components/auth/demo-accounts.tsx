import { ArrowRightIcon } from 'lucide-react'
import { quickLoginAction } from '@/actions/auth'
import { DEMO_ACCOUNTS } from '@/lib/constants'
import { EntityAvatar } from '@/components/shared'

export function DemoAccounts() {
  return (
    <section aria-labelledby="demo-heading" className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        <h2 id="demo-heading" className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          One-click demo accounts
        </h2>
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-4">
        {DEMO_ACCOUNTS.map((group) => (
          <div key={group.group} className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">{group.group}</p>
            <div className="flex flex-col gap-2">
              {group.accounts.map((account) => (
                <form key={account.email} action={quickLoginAction}>
                  <input type="hidden" name="email" value={account.email} />
                  <input type="hidden" name="password" value={account.password} />
                  <button
                    type="submit"
                    className="group flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-3 text-left transition-colors outline-none hover:bg-surface-container-low focus-visible:ring-3 focus-visible:ring-ring/40"
                  >
                    <EntityAvatar name={account.label} className="size-9 text-xs" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{account.label}</span>
                      <span className="truncate text-xs text-muted-foreground">{account.meta}</span>
                    </span>
                    <ArrowRightIcon
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </form>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
