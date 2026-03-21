'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, Mail, X, Calendar, Clock, MapPin } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getUpcomingReminders, markReminderSent } from '@/lib/store'
import type { Event, RSVP } from '@/lib/types'

interface ReminderAlertProps {
  userId: string
}

export function ReminderAlert({ userId }: ReminderAlertProps) {
  const router = useRouter()
  const [reminders, setReminders] = useState<{ event: Event; rsvp: RSVP }[]>([])
  const [showDialog, setShowDialog] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const upcoming = getUpcomingReminders(userId)
    setReminders(upcoming)
    if (upcoming.length > 0) {
      setShowDialog(true)
    }
  }, [userId])

  const handleDismiss = () => {
    reminders.forEach(({ event, rsvp }) => {
      markReminderSent(event.id, rsvp.userId)
    })
    setDismissed(true)
    setShowDialog(false)
  }

  const handleViewEvent = (eventId: string) => {
    setShowDialog(false)
    router.push(`/student/event/${eventId}`)
  }

  if (dismissed || reminders.length === 0) {
    return null
  }

  return (
    <>
      {/* Compact banner alert */}
      <Alert className="mb-4 border-primary/20 bg-primary/5">
        <Bell className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">Event Reminder</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>
            You have {reminders.length} event{reminders.length > 1 ? 's' : ''} happening tomorrow!
          </span>
          <Button
            variant="link"
            size="sm"
            className="text-primary"
            onClick={() => setShowDialog(true)}
          >
            View Details
          </Button>
        </AlertDescription>
      </Alert>

      {/* Detail dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              Event Reminder
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This is a reminder that you are registered for the following event{reminders.length > 1 ? 's' : ''} happening tomorrow:
            </p>

            {reminders.map(({ event }) => (
              <Card
                key={event.id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => handleViewEvent(event.id)}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{event.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 pb-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {new Date(event.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{event.location}</span>
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={handleDismiss}>
                <X className="mr-2 h-4 w-4" />
                Dismiss
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              In production, this reminder would be sent to your email address one day before the event.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
