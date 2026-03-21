'use client'

import { Calendar, Clock, MapPin, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Event } from '@/lib/types'
import { CATEGORY_COLORS, EVENT_CATEGORIES } from '@/lib/types'
import { getEventRSVPCount } from '@/lib/store'
import { cn } from '@/lib/utils'

interface EventCardProps {
  event: Event
  onClick?: () => void
  showRSVPCount?: boolean
}

export function EventCard({ event, onClick, showRSVPCount = true }: EventCardProps) {
  const rsvpCount = showRSVPCount ? getEventRSVPCount(event.id) : 0
  const categoryLabel = EVENT_CATEGORIES.find((c) => c.value === event.category)?.label || 'Other'
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':')
    const date = new Date()
    date.setHours(parseInt(hours), parseInt(minutes))
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  }

  return (
    <Card 
      className={cn(
        'overflow-hidden transition-all hover:shadow-md',
        onClick && 'cursor-pointer active:scale-[0.98]'
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Badge 
              variant="secondary" 
              className={cn('mb-2 text-xs', CATEGORY_COLORS[event.category])}
            >
              {categoryLabel}
            </Badge>
            <h3 className="text-balance font-semibold leading-tight text-foreground">
              {event.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {event.description}
            </p>
          </div>
        </div>
        
        <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatTime(event.time)}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{event.location}</span>
          </div>
          {showRSVPCount && (
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>{rsvpCount}/{event.capacity}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
