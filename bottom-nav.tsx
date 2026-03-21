'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Calendar, PlusCircle, User, LayoutDashboard } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'

export function BottomNav() {
  const pathname = usePathname()
  const { user } = useAuth()

  if (!user) return null

  const isOrganizer = user.role === 'organizer'

  const studentLinks = [
    { href: '/student', icon: Home, label: 'Home' },
    { href: '/student/my-events', icon: Calendar, label: 'My Events' },
    { href: '/student/profile', icon: User, label: 'Profile' },
  ]

  const organizerLinks = [
    { href: '/organizer', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/organizer/create', icon: PlusCircle, label: 'Create' },
    { href: '/organizer/profile', icon: User, label: 'Profile' },
  ]

  const links = isOrganizer ? organizerLinks : studentLinks

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-4">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <link.icon className={cn('h-5 w-5', isActive && 'fill-primary/20')} />
              <span className="font-medium">{link.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
