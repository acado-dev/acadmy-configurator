import { expect, test } from 'bun:test';
import { canManageEvent, eventAuthId, eventAuthQuery, eventPublicPath, eventRegistrationSchema, isPublicEvent, registrationAvailability, registrationsForEvent, type EventRegistration } from '../src/lib/eventRegistrationRules';
import type { Event } from '../src/types/event';

const details = {
  fullName: 'Maya Rao', email: 'maya@example.com', phone: '+91 555 010 2233', country: 'India', nationality: 'Indian',
  dateOfBirth: '2003-10-01', degreeLevel: 'Master’s', targetIntake: 'Autumn 2027', education: 'BSc in Mathematics',
  speakerQuestion: '', privacyConsent: true, communicationConsent: false,
};
const registered: EventRegistration = { ...details, eventId: 'event-a', learnerId: 'demo:maya@example.com', status: 'registered', submittedAt: '2026-11-19T08:00:00Z' };
const event = { id: 'event-a', status: 'active', registrationSettings: { approval: 'auto', enableWaitlist: false, maxSeats: 1 }, registrationStartDate: '2026-11-10', registrationEndDate: '2026-11-25' } as Event;
const today = new Date(2026, 10, 19, 12);

test('QR links and learner account flow keep the exact event reference', () => {
  expect(eventPublicPath('event-a')).toBe('/event/event-a');
  expect(eventPublicPath('event-b')).not.toBe(eventPublicPath('event-a'));
  expect(eventAuthId(eventAuthQuery('event-a'))).toBe('event-a');
  expect(eventAuthId('?event=https://example.com')).toBeNull();
});

test('registrations belong only to their selected event', () => {
  const other = { ...registered, eventId: 'event-b' };
  expect(registrationsForEvent([other, registered], 'event-a')).toEqual([registered]);
});

test('university admins only manage events assigned to their university', () => {
  expect(canManageEvent({ universityId: 'u-jamk' }, true, 'u-jamk')).toBe(true);
  expect(canManageEvent({ universityId: 'u-jamk' }, true, 'u-xamk')).toBe(false);
  expect(canManageEvent({}, true)).toBe(false);
  expect(canManageEvent({ universityId: 'u-jamk' }, false)).toBe(true);
});

test('a draft event cannot be opened using a QR link', () => {
  expect(isPublicEvent({ status: 'draft' })).toBe(false);
  expect(isPublicEvent({ status: 'active' })).toBe(true);
});

test('privacy consent is required, communication consent and speaker question are not', () => {
  expect(eventRegistrationSchema.safeParse({ ...details, privacyConsent: false }).success).toBe(false);
  expect(eventRegistrationSchema.parse(details)).toMatchObject({ privacyConsent: true, communicationConsent: false, speakerQuestion: '' });
});

test('registration rejects an invalid date of birth', () => {
  expect(eventRegistrationSchema.safeParse({ ...details, dateOfBirth: '2003-02-30' }).success).toBe(false);
});

test('registration honors the closing date including the last day', () => {
  expect(registrationAvailability(event, [], new Date(2026, 10, 25, 22))).toEqual({ status: 'registered' });
  expect(registrationAvailability(event, [], new Date(2026, 10, 26, 0))).toEqual({ error: 'Registration is closed for this event.' });
});

test('seat limits follow the selected event and its waitlist setting', () => {
  expect(registrationAvailability(event, [{ ...registered, eventId: 'event-b' }], today)).toEqual({ status: 'registered' });
  expect(registrationAvailability(event, [registered], today)).toEqual({ error: 'This event is full.' });
  expect(registrationAvailability({ ...event, registrationSettings: { ...event.registrationSettings, enableWaitlist: true } }, [registered], today)).toEqual({ status: 'waitlisted' });
});

test('manual approval does not count a submission as registered', () => {
  expect(registrationAvailability({ ...event, registrationSettings: { ...event.registrationSettings, approval: 'manual' } }, [], today)).toEqual({ status: 'pending' });
});