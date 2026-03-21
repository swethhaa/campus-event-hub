'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Clock, MapPin, Users, User as UserIcon, Bell } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { getEventById, hasUserRSVPd, createRSVP, deleteRSVP, getEventRSVPCount, updateReminderPreference, getRSVPsByUser } from '@/lib/store'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import type { Event } from '@/lib/types'
import { EVENT_CATEGORIES, CATEGORY_COLORS } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user } = useAuth()
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [isRSVPd, setIsRSVPd] = useState(false)
  const [rsvpCount, setRsvpCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [reminderEnabled, setReminderEnabled] = useState(true)

  useEffect(() => {
    const eventData = getEventById(id)
    if (eventData) {
      setEvent(eventData)
      setRsvpCount(getEventRSVPCount(id))
      if (user) {
        const hasRsvp = hasUserRSVPd(id, user.id)
        setIsRSVPd(hasRsvp)
        if (hasRsvp) {
          const userRsvps = getRSVPsByUser(user.id)
          const currentRsvp = userRsvps.find((r) => r.eventId === id)
          if (currentRsvp) {
            setReminderEnabled(currentRsvp.reminderEnabled)
          }
        }
      }
    }
  }, [id, user])

  const handleRSVP = async () => {
    if (!user || !event) return
    setIsLoading(true)

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300))

    if (isRSVPd) {
      deleteRSVP(event.id, user.id)
      setIsRSVPd(false)
      setRsvpCount((prev) => prev - 1)
    } else {
      if (rsvpCount >= event.capacity) {
        setIsLoading(false)
        return
      }
      createRSVP({
        id: crypto.randomUUID(),
        eventId: event.id,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        reminderEnabled: reminderEnabled,
        reminderSent: false,
        createdAt: new Date().toISOString(),
      })
      setIsRSVPd(true)
      setRsvpCount((prev) => prev + 1)
    }

    setIsLoading(false)
  }

  if (!event) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    )
  }

  const categoryLabel = EVENT_CATEGORIES.find((c) => c.value === event.category)?.label || 'Other'
  const isFull = rsvpCount >= event.capacity
  const eventDate = new Date(event.date)
  const isPast = eventDate < new Date()

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':')
    const date = new Date()
    date.setHours(parseInt(hours), parseInt(minutes))
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  return (
    <>
      <PageHeader title="Event Details" showBack />

      <main className="px-4 py-4">
        <Badge className={cn('mb-3', CATEGORY_COLORS[event.category])}>
          {categoryLabel}
        </Badge>

        <h1 className="text-balance text-2xl font-bold text-foreground">
          {event.title}
        </h1>

        <p className="mt-3 text-muted-foreground">{event.description}</p>

        {/* Event Details Card */}
        <Card className="mt-6">
          <CardContent className="flex flex-col gap-4 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {formatDate(event.date)}
                </p>
                <p className="text-xs text-muted-foreground">Date</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {formatTime(event.time)}
                </p>
                <p className="text-xs text-muted-foreground">Time</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {event.location}
                </p>
                <p className="text-xs text-muted-foreground">Location</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {rsvpCount} / {event.capacity} spots filled
                </p>
                <p className="text-xs text-muted-foreground">Capacity</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/50">
                <UserIcon className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {event.organizerName}
                </p>
                <p className="text-xs text-muted-foreground">Organizer</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registration Section */}
        <div className="mt-6 space-y-4">
          {/* Reminder toggle - show when registered or about to register */}
          {!isPast && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="flex items-center gap-3 p-4">
                <Bell className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <Label htmlFor="reminder" className="text-sm font-medium">
                    Email Reminder
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Get notified one day before the event
                  </p>
                </div>
                <Checkbox
                  id="reminder"
                  checked={reminderEnabled}
                  onCheckedChange={(checked) => {
                    setReminderEnabled(checked === true)
                    if (isRSVPd && user && event) {
                      updateReminderPreference(event.id, user.id, checked === true)
                    }
                  }}
                />
              </CardContent>
            </Card>
          )}

          {isPast ? (
            <Button disabled className="w-full">
              Event has ended
            </Button>
          ) : isRSVPd ? (
            <Button
              variant="outline"
              className="w-full"
              onClick={handleRSVP}
              disabled={isLoading}
            >
              {isLoading ? <Spinner className="h-4 w-4" /> : 'Cancel Registration'}
            </Button>
          ) : (
            <Button
              className="w-full"
              onClick={handleRSVP}
              disabled={isLoading || isFull}
            >
              {isLoading ? (
                <Spinner className="h-4 w-4" />
              ) : isFull ? (
                'Event is Full'
              ) : (
                'Register for Event'
              )}
            </Button>
          )}
        </div>
      </main>
    </>
  )
}
