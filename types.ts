export type UserRole = 'student' | 'organizer'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  createdAt: string
}

export interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  category: EventCategory
  capacity: number
  organizerId: string
  organizerName: string
  imageUrl?: string
  createdAt: string
}

export interface RSVP {
  id: string
  eventId: string
  userId: string
  userName: string
  userEmail: string
  reminderEnabled: boolean
  reminderSent: boolean
  createdAt: string
}

export type EventCategory = 
  | 'academic'
  | 'social'
  | 'sports'
  | 'arts'
  | 'career'
  | 'wellness'
  | 'other'

export const EVENT_CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: 'academic', label: 'Academic' },
  { value: 'social', label: 'Social' },
  { value: 'sports', label: 'Sports' },
  { value: 'arts', label: 'Arts & Culture' },
  { value: 'career', label: 'Career' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'other', label: 'Other' },
]

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  academic: 'bg-blue-100 text-blue-700',
  social: 'bg-pink-100 text-pink-700',
  sports: 'bg-green-100 text-green-700',
  arts: 'bg-purple-100 text-purple-700',
  career: 'bg-amber-100 text-amber-700',
  wellness: 'bg-teal-100 text-teal-700',
  other: 'bg-gray-100 text-gray-700',
}
