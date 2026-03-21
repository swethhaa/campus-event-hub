'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { getEvents } from '@/lib/store'
import { PageHeader } from '@/components/page-header'
import { EventCard } from '@/components/event-card'
import { ReminderAlert } from '@/components/reminder-alert'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Empty, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import type { Event, EventCategory } from '@/lib/types'
import { EVENT_CATEGORIES } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function StudentHomePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all')

  useEffect(() => {
    setEvents(getEvents())
  }, [])

  const filteredEvents = useMemo(() => {
    return events
      .filter((event) => {
        const matchesSearch =
          event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.location.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory =
          selectedCategory === 'all' || event.category === selectedCategory
        return matchesSearch && matchesCategory
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [events, searchQuery, selectedCategory])

  const upcomingEvents = filteredEvents.filter(
    (event) => new Date(event.date) >= new Date()
  )

  return (
    <>
      <PageHeader
        title={`Hi, ${user?.name?.split(' ')[0] || 'Student'}`}
        subtitle="Discover events happening on campus"
      />

      <main className="px-4 py-4">
        {/* Event Reminders */}
        {user && <ReminderAlert userId={user.id} />}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category Filter */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          <Badge
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            className={cn(
              'cursor-pointer whitespace-nowrap',
              selectedCategory === 'all' && 'bg-primary text-primary-foreground'
            )}
            onClick={() => setSelectedCategory('all')}
          >
            All Events
          </Badge>
          {EVENT_CATEGORIES.map((category) => (
            <Badge
              key={category.value}
              variant={selectedCategory === category.value ? 'default' : 'outline'}
              className={cn(
                'cursor-pointer whitespace-nowrap',
                selectedCategory === category.value && 'bg-primary text-primary-foreground'
              )}
              onClick={() => setSelectedCategory(category.value)}
            >
              {category.label}
            </Badge>
          ))}
        </div>

        {/* Events List */}
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            Upcoming Events ({upcomingEvents.length})
          </h2>
          
          {upcomingEvents.length === 0 ? (
            <Empty className="mt-8">
              <EmptyTitle>No events found</EmptyTitle>
              <EmptyDescription>
                {searchQuery || selectedCategory !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Check back later for new events'}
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
        </section>
      </main>
    </>
  )
}
