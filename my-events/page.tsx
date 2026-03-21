'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getRSVPsByUser, getEventById } from '@/lib/store'
import { PageHeader } from '@/components/page-header'
import { EventCard } from '@/components/event-card'
import { Empty, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Event } from '@/lib/types'

export default function MyEventsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])

  useEffect(() => {
    if (user) {
      const rsvps = getRSVPsByUser(user.id)
      const eventList = rsvps
        .map((rsvp) => getEventById(rsvp.eventId))
        .filter((e): e is Event => e !== undefined)
      setEvents(eventList)
    }
  }, [user])

  const now = new Date()
  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const pastEvents = events
    .filter((e) => new Date(e.date) < now)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <>
      <PageHeader title="My Events" subtitle="Events you've signed up for" />

      <main className="px-4 py-4">
        <Tabs defaultValue="upcoming">
          <TabsList className="w-full">
            <TabsTrigger value="upcoming" className="flex-1">
              Upcoming ({upcomingEvents.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="flex-1">
              Past ({pastEvents.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-4">
            {upcomingEvents.length === 0 ? (
              <Empty className="mt-8">
                <EmptyTitle>No upcoming events</EmptyTitle>
                <EmptyDescription>
                  Browse events and register to see them here
                </EmptyDescription>
              </Empty>
            ) : (
              <div className="flex flex-col gap-3">
                {upcomingEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onClick={() => router.push(`/student/event/${event.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="mt-4">
            {pastEvents.length === 0 ? (
              <Empty className="mt-8">
                <EmptyTitle>No past events</EmptyTitle>
                <EmptyDescription>
                  Events you attended will appear here
                </EmptyDescription>
              </Empty>
            ) : (
              <div className="flex flex-col gap-3">
                {pastEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onClick={() => router.push(`/student/event/${event.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </>
  )
}
