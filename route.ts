import { NextResponse } from 'next/server'
import { getEventById, updateEvent, deleteEvent, getEventRSVPCount } from '@/lib/server-store'
import { requireOrganizer } from '@/lib/auth'
import type { EventCategory } from '@/lib/types'

const VALID_CATEGORIES: EventCategory[] = [
  'academic', 'social', 'sports', 'arts', 'career', 'wellness', 'other'
]

// GET /api/events/[id] - Get a single event
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const event = getEventById(id)

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      )
    }

    const registeredCount = getEventRSVPCount(id)

    return NextResponse.json({
      event: {
        ...event,
        registeredCount,
        seatsLeft: event.capacity - registeredCount,
      },
    })
  } catch (error) {
    console.error('Get event error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/events/[id] - Update an event (organizer only, must own the event)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if user is an organizer
    let organizer
    try {
      organizer = await requireOrganizer()
    } catch {
      return NextResponse.json(
        { error: 'Only organizers can update events' },
        { status: 403 }
      )
    }

    const event = getEventById(id)
    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      )
    }

    // Check if organizer owns this event
    if (event.organizerId !== organizer.userId) {
      return NextResponse.json(
        { error: 'You can only update your own events' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { title, description, date, time, location, category, capacity } = body

    // Build update object with validation
    const updates: Partial<typeof event> = {}

    if (title !== undefined) {
      if (title.trim().length < 3) {
        return NextResponse.json(
          { error: 'Title must be at least 3 characters' },
          { status: 400 }
        )
      }
      updates.title = title.trim()
    }

    if (description !== undefined) {
      if (description.trim().length < 10) {
        return NextResponse.json(
          { error: 'Description must be at least 10 characters' },
          { status: 400 }
        )
      }
      updates.description = description.trim()
    }

    if (category !== undefined) {
      if (!VALID_CATEGORIES.includes(category)) {
        return NextResponse.json(
          { error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}` },
          { status: 400 }
        )
      }
      updates.category = category
    }

    if (capacity !== undefined) {
      const capacityNum = parseInt(capacity, 10)
      if (isNaN(capacityNum) || capacityNum < 1) {
        return NextResponse.json(
          { error: 'Capacity must be a positive number' },
          { status: 400 }
        )
      }
      updates.capacity = capacityNum
    }

    if (date !== undefined) updates.date = date
    if (time !== undefined) updates.time = time
    if (location !== undefined) updates.location = location.trim()

    updateEvent(id, updates)

    const updatedEvent = getEventById(id)

    return NextResponse.json({
      message: 'Event updated successfully',
      event: updatedEvent,
    })
  } catch (error) {
    console.error('Update event error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/events/[id] - Delete an event (organizer only, must own the event)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if user is an organizer
    let organizer
    try {
      organizer = await requireOrganizer()
    } catch {
      return NextResponse.json(
        { error: 'Only organizers can delete events' },
        { status: 403 }
      )
    }

    const event = getEventById(id)
    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      )
    }

    // Check if organizer owns this event
    if (event.organizerId !== organizer.userId) {
      return NextResponse.json(
        { error: 'You can only delete your own events' },
        { status: 403 }
      )
    }

    deleteEvent(id)

    return NextResponse.json({
      message: 'Event deleted successfully',
    })
  } catch (error) {
    console.error('Delete event error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
