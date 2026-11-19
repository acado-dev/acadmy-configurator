import { z } from 'zod';
import type { Event } from '@/types/event';

const requiredText = (max: number) => z.string().trim().min(1, 'This field is required.').max(max);
const validDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const eventRegistrationSchema = z.object({
  fullName: requiredText(100),
  email: z.string().trim().email().max(255).transform(value => value.toLowerCase()),
  phone: z.string().trim().max(25).refine(value => /^\+?[\d ().-]+$/.test(value) && value.replace(/\D/g, '').length >= 7 && value.replace(/\D/g, '').length <= 15, 'Enter a valid phone number.'),
  country: requiredText(100),
  nationality: requiredText(100),
  dateOfBirth: z.string().refine(value => validDate(value) && value <= new Date().toISOString().slice(0, 10), 'Enter a valid date of birth.'),
  degreeLevel: requiredText(100),
  targetIntake: requiredText(100),
  education: requiredText(500),
  speakerQuestion: z.string().trim().max(500),
  privacyConsent: z.boolean().refine(value => value, 'Please agree to the use of your information for this event.'),
  communicationConsent: z.boolean(),
});

export type EventRegistrationDetails = z.infer<typeof eventRegistrationSchema>;
export type EventRegistrationStatus = 'registered' | 'pending' | 'waitlisted';
export type EventRegistration = EventRegistrationDetails & {
  eventId: string;
  learnerId: string;
  submittedAt: string;
  status: EventRegistrationStatus;
  sample?: boolean;
};

export const registrationStatusLabel: Record<EventRegistrationStatus, string> = {
  registered: 'Registered', pending: 'Pending approval', waitlisted: 'Waitlisted',
};

export const eventPublicPath = (id: string) => `/event/${encodeURIComponent(id)}`;
export const eventAuthQuery = (id: string) => `?${new URLSearchParams({ event: id })}`;
export const eventAuthId = (search: string) => {
  const id = new URLSearchParams(search).get('event');
  return id && /^[\w-]{1,100}$/.test(id) ? id : null;
};

export const canManageEvent = (event: Pick<Event, 'universityId'>, universityPanel: boolean, scope?: string) =>
  !universityPanel || Boolean(scope && event.universityId === scope);

export const isPublicEvent = (event: Pick<Event, 'status' | 'publishedAt'>) =>
  event.status === 'active' || event.status === 'completed' || (event.status === 'cancelled' && Boolean(event.publishedAt));

export const registrationsForEvent = (rows: EventRegistration[], eventId: string) =>
  rows.filter(row => row.eventId === eventId);

export function registrationAvailability(event: Event, rows: EventRegistration[], now = new Date()) {
  const day = now.toLocaleDateString('sv-SE');
  if (event.status !== 'active') return { error: 'Registration is closed for this event.' } as const;
  if (event.registrationStartDate && day < event.registrationStartDate.slice(0, 10)) return { error: 'Registration has not opened yet.' } as const;
  if (event.registrationEndDate && day > event.registrationEndDate.slice(0, 10)) return { error: 'Registration is closed for this event.' } as const;
  const { approval, maxSeats, enableWaitlist } = event.registrationSettings ?? {};
  const occupied = registrationsForEvent(rows, event.id).filter(row => row.status !== 'waitlisted').length;
  if (maxSeats && occupied >= maxSeats) {
    return enableWaitlist ? { status: 'waitlisted' } as const : { error: 'This event is full.' } as const;
  }
  return { status: approval === 'manual' ? 'pending' : 'registered' } as const;
}