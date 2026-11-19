import { useState } from 'react';
import { Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { maskEmail } from '@/lib/selectionStorage';
import { registrationStatusLabel, type EventRegistration } from '@/lib/eventRegistrationRules';

const date = (value: string, dateOnly = false) => new Date(dateOnly ? `${value}T00:00:00` : value).toLocaleDateString();
const consent = (value: boolean) => value ? 'Granted' : 'Not granted';
const maskedPhone = (value: string) => `•••• ${value.replace(/\D/g, '').slice(-4)}`;

export default function EventRegisteredUsers({ title, rows }: { title: string; rows: EventRegistration[] }) {
  const [selected, setSelected] = useState<EventRegistration | null>(null);
  const details = selected ? [
    ['Full name', selected.fullName], ['Email address', selected.email], ['Phone number', selected.phone],
    ['Current country', selected.country], ['Nationality', selected.nationality], ['Date of birth', date(selected.dateOfBirth, true)],
    ['Degree level interested in', selected.degreeLevel], ['Target intake', selected.targetIntake],
    ['Current education / background', selected.education], ['Question submitted for the speaker', selected.speakerQuestion || 'Not provided'],
    ['Privacy consent', consent(selected.privacyConsent)], ['Communication consent', consent(selected.communicationConsent)],
    ['Status', registrationStatusLabel[selected.status]], ['Submitted on', date(selected.submittedAt)],
  ] : [];

  return <>
    <Card>
      <CardHeader><CardTitle>Registered Users ({rows.filter(row => row.status === 'registered').length})</CardTitle></CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader><TableRow>{['Full name', 'Email', 'Phone', 'Current country', 'Nationality', 'Date of birth', 'Degree level', 'Target intake', 'Current education / background', 'Speaker question', 'Privacy consent', 'Communication consent', 'Status', 'Submitted on', 'Details'].map(label => <TableHead key={label} className="whitespace-nowrap">{label}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 && <TableRow><TableCell colSpan={15} className="py-8 text-center text-muted-foreground">No registrations for this event yet.</TableCell></TableRow>}
              {rows.map(row => <TableRow key={row.learnerId}>
                <TableCell className="whitespace-nowrap font-medium">{row.fullName}{row.sample && <Badge variant="outline" className="ml-2">Sample</Badge>}</TableCell>
                <TableCell>{maskEmail(row.email)}</TableCell><TableCell className="whitespace-nowrap">{maskedPhone(row.phone)}</TableCell>
                <TableCell>{row.country}</TableCell><TableCell>{row.nationality}</TableCell><TableCell className="whitespace-nowrap">{date(row.dateOfBirth, true)}</TableCell>
                <TableCell>{row.degreeLevel}</TableCell><TableCell>{row.targetIntake}</TableCell>
                <TableCell><span className="line-clamp-2 min-w-32">{row.education}</span></TableCell><TableCell>{row.speakerQuestion ? 'Provided' : 'Not provided'}</TableCell>
                <TableCell>{consent(row.privacyConsent)}</TableCell><TableCell>{consent(row.communicationConsent)}</TableCell>
                <TableCell><Badge variant="secondary" className="whitespace-nowrap">{registrationStatusLabel[row.status]}</Badge></TableCell><TableCell>{date(row.submittedAt)}</TableCell>
                <TableCell><Button variant="ghost" size="icon" aria-label={`View registration for ${row.fullName}`} title="View registration" onClick={() => setSelected(row)}><Eye className="h-4 w-4" /></Button></TableCell>
              </TableRow>)}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
    <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open) setSelected(null); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{selected?.fullName}</DialogTitle><DialogDescription>{title}{selected?.sample ? ' · Sample registration' : ' · Registration details'}</DialogDescription></DialogHeader>
        <dl className="grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="break-words text-sm font-medium">{value}</dd></div>)}
        </dl>
      </DialogContent>
    </Dialog>
  </>;
}