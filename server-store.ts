// Server-side in-memory store for API routes
// In production, replace with a real database (MongoDB, PostgreSQL, etc.)

import type { User, Event, RSVP, EventCategory } from './types'

// In-memory storage (resets on server restart)
// For persistence, use a database or Vercel KV/Redis
const store: {
  users: User[]
  events: Event[]
  rsvps: RSVP[]
} = {
  users: [],
  events: [
    {
      id: '1',
      title: 'Spring Career Fair',
      description: 'Connect with top employers from various industries. Bring your resume and dress professionally!',
      date: '2026-04-15',
      time: '10:00',
      location: 'Student Union Ballroom',
      category: 'career' as EventCategory,
      capacity: 500,
      organizerId: 'org1',
      organizerName: 'Career Services',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Yoga in the Park',
      description: 'Join us for a relaxing outdoor yoga session. All skill levels welcome. Mats provided.',
      date: '2026-04-10',
      time: '08:00',
      location: 'Campus Green',
      category: 'wellness' as EventCategory,
      capacity: 30,
      organizerId: 'org1',
      organizerName: 'Wellness Center',
      createdAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Intramural Basketball Tournament',
      description: 'Annual basketball tournament open to all students. Form teams of 5 and compete for prizes!',
      date: '2026-04-20',
      time: '14:00',
      location: 'Recreation Center',
      category: 'sports' as EventCategory,
      capacity: 100,
      organizerId: 'org1',
      organizerName: 'Athletics Department',
      createdAt: new Date().toISOString(),
    },
    {
      id: '4',
      title: 'Guest Lecture: AI Ethics',
      description: 'Dr. Sarah Chen discusses the ethical implications of artificial intelligence in modern society.',
      date: '2026-04-12',
      time: '15:00',
      location: 'Science Building Auditorium',
      category: 'academic' as EventCategory,
      capacity: 200,
      organizerId: 'org1',
      organizerName: 'Computer Science Dept',
      createdAt: new Date().toISOString(),
    },
    {
      id: '5',
      title: 'Spring Concert',
      description: 'Enjoy performances by student bands and special guest artists. Food trucks available!',
      date: '2026-04-25',
      time: '18:00',
      location: 'Amphitheater',
      category: 'arts' as EventCategory,
      capacity: 1000,
      organizerId: 'org1',
      organizerName: 'Student Activities Board',
      createdAt: new Date().toISOString(),
    },
  ],
  rsvps: [],
}

// User functions
export function getUsers(): User[] {
  return store.users
}

export function getUserById(id: string): User | undefined {
  return store.users.find((u) => u.id === id)
}

export function getUserByEmail(email: string): User | undefined {
  return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function createUser(user: User): void {
  store.users.push(user)
}

// Event functions
export function getEvents(): Event[] {
  return store.events
}

export function getEventById(id: string): Event | undefined {
  return store.events.find((e) => e.id === id)
}

export function getEventsByOrganizer(organizerId: string): Event[] {
  return store.events.filter((e) => e.organizerId === organizerId)
}

export function createEvent(event: Event): void {
  store.events.push(event)
}

export function updateEvent(eventId: string, updates: Partial<Event>): boolean {
  const index = store.events.findIndex((e) => e.id === eventId)
  if (index !== -1) {
    store.events[index] = { ...store.events[index], ...updates }
    return true
  }
  return false
}

export function deleteEvent(eventId: string): boolean {
  const index = store.events.findIndex((e) => e.id === eventId)
  if (index !== -1) {
    store.events.splice(index, 1)
    // Also delete associated RSVPs
    store.rsvps = store.rsvps.filter((r) => r.eventId !== eventId)
    return true
  }
  return false
}

// RSVP functions
export function getRSVPs(): RSVP[] {
  return store.rsvps
}

export function getRSVPsByEvent(eventId: string): RSVP[] {
  return store.rsvps.filter((r) => r.eventId === eventId)
}

export function getRSVPsByUser(userId: string): RSVP[] {
  return store.rsvps.filter((r) => r.userId === userId)
}

export function hasUserRSVPd(eventId: string, userId: string): boolean {
  return store.rsvps.some((r) => r.eventId === eventId && r.userId === userId)
}

export function createRSVP(rsvp: RSVP): void {
  store.rsvps.push(rsvp)
}

export function deleteRSVP(eventId: string, userId: string): boolean {
  const index = store.rsvps.findIndex(
    (r) => r.eventId === eventId && r.userId === userId
  )
  if (index !== -1) {
    store.rsvps.splice(index, 1)
    return true
  }
  return false
}

export function getEventRSVPCount(eventId: string): number {
  return getRSVPsByEvent(eventId).length
}
