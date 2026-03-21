'use client'

import type { User, Event, RSVP } from './types'

const STORAGE_KEYS = {
  users: 'campus_hub_users',
  events: 'campus_hub_events',
  rsvps: 'campus_hub_rsvps',
  currentUser: 'campus_hub_current_user',
}

// Sample events for demo
const SAMPLE_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Spring Career Fair',
    description: 'Connect with top employers from various industries. Bring your resume and dress professionally!',
    date: '2026-04-15',
    time: '10:00',
    location: 'Student Union Ballroom',
    category: 'career',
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
    category: 'wellness',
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
    category: 'sports',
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
    category: 'academic',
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
    category: 'arts',
    capacity: 1000,
    organizerId: 'org1',
    organizerName: 'Student Activities Board',
    createdAt: new Date().toISOString(),
  },
]

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  const stored = localStorage.getItem(key)
  if (!stored) return defaultValue
  try {
    return JSON.parse(stored)
  } catch {
    return defaultValue
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// Initialize with sample data if empty
function initializeStore(): void {
  if (typeof window === 'undefined') return
  const events = getFromStorage<Event[]>(STORAGE_KEYS.events, [])
  if (events.length === 0) {
    setToStorage(STORAGE_KEYS.events, SAMPLE_EVENTS)
  }
}

// User functions
export function getUsers(): User[] {
  return getFromStorage<User[]>(STORAGE_KEYS.users, [])
}

export function getUserByEmail(email: string): User | undefined {
  const users = getUsers()
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function createUser(user: User): void {
  const users = getUsers()
  users.push(user)
  setToStorage(STORAGE_KEYS.users, users)
}

export function getCurrentUser(): User | null {
  return getFromStorage<User | null>(STORAGE_KEYS.currentUser, null)
}

export function setCurrentUser(user: User | null): void {
  setToStorage(STORAGE_KEYS.currentUser, user)
}

// Event functions
export function getEvents(): Event[] {
  initializeStore()
  return getFromStorage<Event[]>(STORAGE_KEYS.events, [])
}

export function getEventById(id: string): Event | undefined {
  const events = getEvents()
  return events.find((e) => e.id === id)
}

export function getEventsByOrganizer(organizerId: string): Event[] {
  const events = getEvents()
  return events.filter((e) => e.organizerId === organizerId)
}

export function createEvent(event: Event): void {
  const events = getEvents()
  events.push(event)
  setToStorage(STORAGE_KEYS.events, events)
}

export function updateEvent(eventId: string, updates: Partial<Event>): void {
  const events = getEvents()
  const index = events.findIndex((e) => e.id === eventId)
  if (index !== -1) {
    events[index] = { ...events[index], ...updates }
    setToStorage(STORAGE_KEYS.events, events)
  }
}

export function deleteEvent(eventId: string): void {
  const events = getEvents()
  const filtered = events.filter((e) => e.id !== eventId)
  setToStorage(STORAGE_KEYS.events, filtered)
  // Also delete associated RSVPs
  const rsvps = getRSVPs()
  const filteredRsvps = rsvps.filter((r) => r.eventId !== eventId)
  setToStorage(STORAGE_KEYS.rsvps, filteredRsvps)
}

// RSVP functions
export function getRSVPs(): RSVP[] {
  return getFromStorage<RSVP[]>(STORAGE_KEYS.rsvps, [])
}

export function getRSVPsByEvent(eventId: string): RSVP[] {
  const rsvps = getRSVPs()
  return rsvps.filter((r) => r.eventId === eventId)
}

export function getRSVPsByUser(userId: string): RSVP[] {
  const rsvps = getRSVPs()
  return rsvps.filter((r) => r.userId === userId)
}

export function hasUserRSVPd(eventId: string, userId: string): boolean {
  const rsvps = getRSVPs()
  return rsvps.some((r) => r.eventId === eventId && r.userId === userId)
}

export function createRSVP(rsvp: RSVP): void {
  const rsvps = getRSVPs()
  rsvps.push(rsvp)
  setToStorage(STORAGE_KEYS.rsvps, rsvps)
}

export function deleteRSVP(eventId: string, userId: string): void {
  const rsvps = getRSVPs()
  const filtered = rsvps.filter(
    (r) => !(r.eventId === eventId && r.userId === userId)
  )
  setToStorage(STORAGE_KEYS.rsvps, filtered)
}

export function getEventRSVPCount(eventId: string): number {
  return getRSVPsByEvent(eventId).length
}

// Reminder functions
export function getUpcomingReminders(userId: string): { event: Event; rsvp: RSVP }[] {
  const rsvps = getRSVPsByUser(userId)
  const events = getEvents()
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  
  const dayAfterTomorrow = new Date(tomorrow)
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1)
  
  return rsvps
    .filter((rsvp) => rsvp.reminderEnabled && !rsvp.reminderSent)
    .map((rsvp) => {
      const event = events.find((e) => e.id === rsvp.eventId)
      return event ? { event, rsvp } : null
    })
    .filter((item): item is { event: Event; rsvp: RSVP } => {
      if (!item) return false
      const eventDate = new Date(item.event.date)
      eventDate.setHours(0, 0, 0, 0)
      return eventDate >= tomorrow && eventDate < dayAfterTomorrow
    })
}

export function markReminderSent(eventId: string, userId: string): void {
  const rsvps = getRSVPs()
  const index = rsvps.findIndex((r) => r.eventId === eventId && r.userId === userId)
  if (index !== -1) {
    rsvps[index].reminderSent = true
    setToStorage(STORAGE_KEYS.rsvps, rsvps)
  }
}

export function updateReminderPreference(eventId: string, userId: string, enabled: boolean): void {
  const rsvps = getRSVPs()
  const index = rsvps.findIndex((r) => r.eventId === eventId && r.userId === userId)
  if (index !== -1) {
    rsvps[index].reminderEnabled = enabled
    setToStorage(STORAGE_KEYS.rsvps, rsvps)
  }
}
