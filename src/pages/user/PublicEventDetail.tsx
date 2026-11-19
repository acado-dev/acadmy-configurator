import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { AcadoLogo } from '@/components/AcadoLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getEvent } from '@/lib/eventStorage';
import { eventAuthQuery, isPublicEvent, registrationAvailability, registrationsForEvent, registrationStatusLabel } from '@/lib/eventRegistrationRules';
import { eventLearnerId, saveEventRegistration, useEventRegistrations } from '@/lib/eventRegistrations';

function readLearner(): { email: string; name?: string; phone?: string } | null {
  try {
    const learner = JSON.parse(localStorage.getItem('userAuth') || 'null');
    return learner?.role === 'user' && typeof learner.email === 'string' ? learner : null;
  } catch { return null; }
}

const fields = [
  { name: 'fullName', label: 'Full name', max: 100 },
  { name: 'email', label: 'Email address', max: 255, type: 'email' },
  { name: 'phone', label: 'Phone number', max: 25, type: 'tel' },
  { name: 'country', label: 'Current country', max: 100 },
  { name: 'nationality', label: 'Nationality', max: 100 },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { name: 'degreeLevel', label: 'Degree level interested in', max: 100 },
  { name: 'targetIntake', label: 'Target intake', max: 100 },
] as const;

export default function PublicEventDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const [learner] = useState(readLearner);
  const event = getEvent(id);
  const rows = useEventRegistrations();
  const [privacy, setPrivacy] = useState(false);
  const [communication, setCommunication] = useState(false);
  const [error, setError] = useState('');

  if (!event || !isPublicEvent(event)) return <main className="mx-auto max-w-3xl space-y-6 px-6 py-12"><AcadoLogo className="h-8" /><h1 className="text-3xl font-bold">Event not available</h1><p className="text-muted-foreground">This event may not be published or may no longer be available.</p></main>;

  const registration = learner ? registrationsForEvent(rows, event.id).find(row => row.learnerId === eventLearnerId(learner.email)) : undefined;
  const availability = registrationAvailability(event, rows);
  const open = params.get('register') === '1' && !registration && !availability.error;
  const toggle = (value: boolean) => {
    setError('');
    if (!value) { setPrivacy(false); setCommunication(false); }
    setParams(value ? { register: '1' } : {}, { replace: true });
  };

  const submit = (submission: React.FormEvent<HTMLFormElement>) => {
    submission.preventDefault();
    if (!learner) return;
    const data = Object.fromEntries(new FormData(submission.currentTarget));
    const result = saveEventRegistration(event.id, learner.email, { ...data, privacyConsent: privacy, communicationConsent: communication });
    if (result.error) setError(result.error);
    else toggle(false);
  };

  return <div className="min-h-screen bg-background">
    <header className="border-b"><div className="mx-auto max-w-4xl px-6 py-5"><AcadoLogo className="h-8" /></div></header>
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-10">
      <section className="flex flex-wrap items-start gap-5">
        {event.logo && <img src={event.logo} alt="" className="h-20 w-20 rounded-md border object-cover" />}
        <div className="min-w-0 flex-1 space-y-3">
          <Badge variant="secondary" className="capitalize">{event.mode}</Badge>
          <h1 className="break-words text-3xl font-bold sm:text-4xl">{event.title}</h1>
          <p className="text-muted-foreground">{event.conductedBy}</p>
        </div>
      </section>
      <div className="flex flex-wrap gap-x-6 gap-y-3 border-y py-4 text-sm">
        {event.eventDate && <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{new Date(`${event.eventDate.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>}
        {event.eventTime && <span className="flex items-center gap-2"><Clock className="h-4 w-4" />{event.eventTime}</span>}
        {event.venue && <span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{event.venue}</span>}
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">About this event</h2>
        <p className="whitespace-pre-wrap break-words text-muted-foreground">{event.description}</p>
        {event.expertName && <p className="text-sm"><strong>Speaker:</strong> {event.expertName}</p>}
      </section>
      {registration ? <div role="status" className="space-y-1 rounded-md border bg-muted/30 p-4"><p className="font-semibold">{registrationStatusLabel[registration.status]}</p><p className="text-sm text-muted-foreground">{registration.status === 'registered' ? 'Your event registration is confirmed.' : 'Your event registration has been submitted.'}</p></div>
        : availability.error ? <p className="text-muted-foreground">{availability.error}</p>
        : <Button onClick={() => toggle(true)}>{availability.status === 'waitlisted' ? 'Join waitlist' : 'Register for event'}</Button>}
    </main>
    <Dialog open={open} onOpenChange={toggle}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Event registration</DialogTitle><DialogDescription>{event.title}</DialogDescription></DialogHeader>
        {!learner ? <div className="flex flex-wrap gap-3">
          <Button asChild><Link to={`/user/login${eventAuthQuery(event.id)}`}>Sign in</Link></Button>
          <Button asChild variant="outline"><Link to={`/user/register${eventAuthQuery(event.id)}`}>Create account</Link></Button>
        </div> : <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(field => <div key={field.name} className="space-y-1.5">
              <Label htmlFor={field.name}>{field.label}</Label>
              <Input id={field.name} name={field.name} type={'type' in field ? field.type : 'text'} maxLength={'max' in field ? field.max : undefined}
                max={field.name === 'dateOfBirth' ? new Date().toISOString().slice(0, 10) : undefined}
                defaultValue={field.name === 'email' ? learner.email : field.name === 'fullName' ? learner.name : field.name === 'phone' ? learner.phone : undefined}
                readOnly={field.name === 'email'} required />
            </div>)}
          </div>
          <div className="space-y-1.5"><Label htmlFor="education">Current education / background</Label><Textarea id="education" name="education" required maxLength={500} /></div>
          <div className="space-y-1.5"><Label htmlFor="speakerQuestion">Question for the speaker (optional)</Label><Textarea id="speakerQuestion" name="speakerQuestion" maxLength={500} /></div>
          <div className="flex items-start gap-2"><Checkbox id="event-privacy" checked={privacy} onCheckedChange={value => setPrivacy(value === true)} /><Label htmlFor="event-privacy" className="leading-snug">I agree that Acado and the event organizer may use my details to manage my registration. (Required)</Label></div>
          <div className="flex items-start gap-2"><Checkbox id="event-communication" checked={communication} onCheckedChange={value => setCommunication(value === true)} /><Label htmlFor="event-communication" className="leading-snug">I agree to receive additional communications about this event. (Optional)</Label></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit">Submit registration</Button>
        </form>}
      </DialogContent>
    </Dialog>
  </div>;
}