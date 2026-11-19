import { useSyncExternalStore } from 'react';
import { getEvent } from '@/lib/eventStorage';
import { eventRegistrationSchema, registrationAvailability, registrationsForEvent, type EventRegistration } from '@/lib/eventRegistrationRules';

const KEY = 'acado_event_registrations';
const CHANGE = 'acado:event-registrations';

const samples: EventRegistration[] = [
  { eventId: 'event-sample-1', learnerId: 'demo:aarav.sharma@example.com', fullName: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '+91 555 010 1382', country: 'India', nationality: 'Indian', dateOfBirth: '2002-04-18', degreeLevel: 'Master’s', targetIntake: 'Autumn 2027', education: 'Bachelor of Commerce, final year', speakerQuestion: 'Which work experiences are most helpful for an MBA application?', privacyConsent: true, communicationConsent: false, submittedAt: '2026-10-18T11:15:00Z', status: 'registered', sample: true },
  { eventId: 'event-sample-2', learnerId: 'demo:diya.patel@example.com', fullName: 'Diya Patel', email: 'diya.patel@example.com', phone: '+91 555 010 2894', country: 'India', nationality: 'Indian', dateOfBirth: '2003-07-27', degreeLevel: 'Master’s', targetIntake: 'Spring 2027', education: 'BSc in Statistics', speakerQuestion: 'How should I present a data science portfolio?', privacyConsent: true, communicationConsent: true, submittedAt: '2026-11-12T09:30:00Z', status: 'registered', sample: true },
  { eventId: 'event-sample-jamk', learnerId: 'demo:sofia.laine@example.com', fullName: 'Sofia Laine', email: 'sofia.laine@example.com', phone: '+358 555 010 128', country: 'Finland', nationality: 'Finnish', dateOfBirth: '2004-09-12', degreeLevel: 'Bachelor’s', targetIntake: 'Autumn 2027', education: 'Upper secondary school', speakerQuestion: '', privacyConsent: true, communicationConsent: false, submittedAt: '2026-11-14T10:10:00Z', status: 'registered', sample: true },
];
const initialSnapshot = JSON.stringify(samples);
const snapshot = () => localStorage.getItem(KEY) ?? initialSnapshot;
const readRows = (raw: string): EventRegistration[] => {
  try {
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? rows : samples;
  } catch { return samples; }
};
const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGE, notify);
  const sync = (event: StorageEvent) => { if (event.key === KEY || event.key === null) notify(); };
  window.addEventListener('storage', sync);
  return () => { window.removeEventListener(CHANGE, notify); window.removeEventListener('storage', sync); };
};

export const useEventRegistrations = () => readRows(useSyncExternalStore(subscribe, snapshot));

export const eventLearnerId = (email: string) => `demo:${email.trim().toLowerCase()}`;

export function saveEventRegistration(eventId: string, learnerEmail: string, input: unknown) {
  const result = eventRegistrationSchema.safeParse(input);
  if (!result.success) return { error: result.error.issues[0]?.message ?? 'Check your registration details.' } as const;
  const learnerId = eventLearnerId(learnerEmail);
  if (eventLearnerId(result.data.email) !== learnerId) return { error: 'Use the email address from your account.' } as const;
  const event = getEvent(eventId);
  if (!event) return { error: 'This event is no longer available.' } as const;
  const rows = readRows(snapshot());
  if (registrationsForEvent(rows, event.id).some(row => row.learnerId === learnerId)) return { error: 'You have already submitted a registration for this event.' } as const;
  const availability = registrationAvailability(event, rows);
  if (availability.error) return { error: availability.error } as const;
  const row: EventRegistration = { ...result.data, eventId: event.id, learnerId, status: availability.status, submittedAt: new Date().toISOString() };
  try {
    localStorage.setItem(KEY, JSON.stringify([row, ...rows]));
    window.dispatchEvent(new Event(CHANGE));
    return { row } as const;
  } catch { return { error: 'Registration could not be saved in this browser.' } as const; }
}