import { requireUser } from '@/lib/auth/session'
import { SideNav } from './side-nav'
import { MobileNav } from './mobile-nav'
import { TopBar } from './top-bar'

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser()

  return (
    <div className="min-h-screen bg-background">
      <SideNav role={user.role} />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <TopBar user={{ name: user.name, email: user.email, role: user.role }} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 md:px-8 lg:pb-12">
          {children}
        </main>
      </div>
      <MobileNav role={user.role} />
    </div>
  )
}
