// JWT Authentication utilities for API routes
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import type { User, UserRole } from './types'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'campus-event-hub-secret-key-change-in-production'
)

const ORGANIZER_EMAIL_DOMAIN = '@club.college.edu'

export interface JWTPayload {
  userId: string
  email: string
  name: string
  role: UserRole
}

// Hash password using Web Crypto API (available in Edge Runtime)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password)
  return passwordHash === hash
}

// Determine role based on email domain
export function getRoleFromEmail(email: string): UserRole {
  return email.toLowerCase().endsWith(ORGANIZER_EMAIL_DOMAIN) ? 'organizer' : 'student'
}

// Validate email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Generate JWT token
export async function generateToken(user: User): Promise<string> {
  const token = await new SignJWT({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  } as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET)

  return token
}

// Verify JWT token
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

// Get current user from request cookies
export async function getCurrentUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (!token) {
    return null
  }

  return verifyToken(token)
}

// Check if user is authenticated
export async function requireAuth(): Promise<JWTPayload> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

// Check if user is an organizer
export async function requireOrganizer(): Promise<JWTPayload> {
  const user = await requireAuth()
  if (user.role !== 'organizer') {
    throw new Error('Forbidden: Organizers only')
  }
  return user
}

// Check if user is a student
export async function requireStudent(): Promise<JWTPayload> {
  const user = await requireAuth()
  if (user.role !== 'student') {
    throw new Error('Forbidden: Students only')
  }
  return user
}
