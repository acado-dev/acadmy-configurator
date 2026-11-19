import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Copy, Download, QrCode, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { eventPublicPath } from '@/lib/eventRegistrationRules';
import { enableEventQr } from '@/lib/eventStorage';
import type { Event } from '@/types/event';

export default function EventQR({ event, compact }: { event: Event; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [generated, setGenerated] = useState(event.qrEnabled === true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const url = new URL(eventPublicPath(event.id), window.location.origin).href;
  const filename = `${event.id}-qr.png`;
  const label = generated ? 'View QR Code' : 'Generate QR Code';

  const show = () => {
    try {
      if (!generated) { enableEventQr(event.id); setGenerated(true); }
      setOpen(true);
    } catch { toast.error('Could not save the QR code.'); }
  };
  const download = () => {
    if (!canvas.current) return;
    const link = document.createElement('a');
    link.href = canvas.current.toDataURL('image/png');
    link.download = filename;
    link.click();
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast.success('Event link copied'); }
    catch { toast.error('Could not copy automatically. Select and copy the event link.'); }
  };
  const share = async () => {
    if (!navigator.share) { await copy(); return; }
    try {
      const blob = await new Promise<Blob | null>(resolve => {
        if (canvas.current) canvas.current.toBlob(resolve, 'image/png');
        else resolve(null);
      });
      const files = blob ? [new File([blob], filename, { type: 'image/png' })] : [];
      await navigator.share(files.length && navigator.canShare?.({ files })
        ? { title: event.title, files, url }
        : { title: event.title, url });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) await copy();
    }
  };

  return <>
    <Button variant={compact ? 'ghost' : 'outline'} size={compact ? 'icon' : 'default'} title={label} aria-label={label} onClick={show} className="gap-2">
      <QrCode className="h-4 w-4" />{!compact && label}
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Event QR Code</DialogTitle><DialogDescription>{event.title}</DialogDescription></DialogHeader>
        <div className="flex justify-center rounded-md border p-3">
          <QRCodeCanvas ref={canvas} value={url} size={800} marginSize={4} level="M" role="img" aria-label={`QR code for ${event.title}`} className="aspect-square !h-auto !w-full max-w-56" />
        </div>
        {event.status === 'draft' && <p className="text-sm text-muted-foreground">The link opens once the event is published.</p>}
        <div className="flex gap-2">
          <Input aria-label="Event link" readOnly value={url} onFocus={event => event.target.select()} />
          <Button variant="outline" size="icon" onClick={copy} title="Copy event link" aria-label="Copy event link"><Copy className="h-4 w-4" /></Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={download} className="gap-2"><Download className="h-4 w-4" />Download</Button>
          <Button variant="outline" onClick={share} className="gap-2"><Share2 className="h-4 w-4" />Share</Button>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}