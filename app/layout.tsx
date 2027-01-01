import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const googleSans = localFont({
  src: [
    { path: '../public/fonts/GoogleSans-Variable.woff', weight: '100 900', style: 'normal' },
    { path: '../public/fonts/GoogleSans-Italic-Variable.woff', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-google-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'RecruitHub — Campus Placement Portal',
    template: '%s · RecruitHub',
  },
  description:
    'Campus placement portal where students discover and apply to drives, recruiters manage applicant pipelines, and TPO admins track placement analytics.',
}

export const viewport: Viewport = {
  themeColor: '#f8fafd',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${googleSans.variable} bg-background`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
