import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Download, Copy, ExternalLink, Sparkles, ArrowRight, Clock, Phone, Mail, MessageCircle, RotateCw, Check } from 'lucide-react';
import { MembershipCardVisual } from '@/components/marketing/MembershipCardVisual';
import { Button } from '@/components/ui/Button';
import { Card, Skeleton, Badge } from '@/components/ui/primitives';
import { apiGet, apiPatch } from '@/lib/api';
import { useConfig } from '@/lib/useConfig';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CARD_DESIGNS, DEFAULT_CARD_DESIGN } from '@/data/cardDesigns';
import { buildCardSheet } from '@/lib/cardPdf';

export default function MyCard() {
  const config = useConfig();
  const [card, setCard] = useState(undefined); // undefined=loading, null=none
  const [downloading, setDownloading] = useState(false);
  const [design, setDesign] = useState(DEFAULT_CARD_DESIGN);
  const [savingDesign, setSavingDesign] = useState(false);

  useEffect(() => {
    apiGet('/cards/me')
      .then((d) => { setCard(d.card); if (d.card?.design) setDesign(d.card.design); })
      .catch(() => setCard(null));
  }, []);

  const chooseDesign = async (id) => {
    if (id === design || savingDesign) return;
    const prev = design;
    setDesign(id); // optimistic
    setSavingDesign(true);
    try {
      await apiPatch('/cards/me/design', { design: id });
      toast.success('Card design updated');
    } catch {
      setDesign(prev);
      toast.error('Could not save the design. Please try again.');
    } finally {
      setSavingDesign(false);
    }
  };

  const copyVerify = () => { navigator.clipboard.writeText(card.verifyUrl); toast.success('Verification link copied'); };

  // Snapshots BOTH faces and lays them out as a print-and-cut sheet, so a member
  // can print at actual size, cut out the two panels and glue them back-to-back
  // into a real CR80 card.
  const downloadCard = async () => {
    const front = document.getElementById('print-front');
    const back = document.getElementById('print-back');
    if (!front || !back) return;
    setDownloading(true);
    try {
      const pdf = await buildCardSheet(front, back);
      pdf.save(`arogya-bachat-card-${card.cardId}.pdf`);
      toast.success('Card downloaded (front + back)');
    } catch {
      toast.error('Could not download the card. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (card === undefined) return <Skeleton className="mx-auto h-64 max-w-md rounded-3xl" />;

  if (!card) {
    return (
      <Card className="p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="h-7 w-7" /></span>
        <h2 className="mt-4 font-display text-xl font-bold text-foreground">No card yet</h2>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">Once you purchase a plan, your digital membership card appears here instantly.</p>
        <Button to="/plans" size="lg" className="mt-6">Get your card <ArrowRight className="h-4 w-4" /></Button>
      </Card>
    );
  }

  const pending = card.status === 'pending';
  const waDigits = (config.whatsapp || '').replace(/\D/g, '').slice(-10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Your membership card</h1>
        <p className="mt-1 text-muted-foreground">Show this at any partner facility to claim your discount.</p>
      </div>

      {pending && (
        <div className="rounded-2xl border border-amber-300/60 bg-amber-50/70 p-5 dark:border-amber-900/40 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-400/20 text-amber-600"><Clock className="h-5 w-5" /></span>
            <div>
              <h3 className="font-display font-bold text-foreground">Card under verification</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your payment is confirmed. Our team is verifying your KYC details — your card will be
                <strong className="text-foreground"> activated shortly</strong> (usually within 24 hours). Need help? Contact support:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {config.phone?.support && (
                  <a href={`tel:${config.phone.support}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary">
                    <Phone className="h-4 w-4" /> {config.phone.support}
                  </a>
                )}
                {waDigits && (
                  <a href={`https://wa.me/91${waDigits}?text=${encodeURIComponent(`Hi, I purchased a plan — card no. ${card.cardId}. Please help me with activation.`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                )}
                {config.email?.support && (
                  <a href={`mailto:${config.email.support}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary">
                    <Mail className="h-4 w-4" /> {config.email.support}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div>
          {/* Interactive card — tap / hover to flip and see the back (terms + contact). */}
          <MembershipCardVisual flippable design={design} holderName={card.holderName} planName={card.planName} cardId={card.cardId} validThru={card.validThru} coveredCount={card.coveredCount} qr={card.qr} status={card.status} />
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <RotateCw className="h-3.5 w-3.5" /> Tap the card to flip and see the back
          </p>

          {/* Hidden flat faces captured for the print-and-cut PDF (front + back).
              Explicit CR80 pixel size (ratio 1.6) so the capture never clips the
              rounded bottom — html-to-image mis-measures aspect-ratio boxes. */}
          <div aria-hidden className="pointer-events-none fixed left-[-9999px] top-0 space-y-4">
            <div id="print-front" style={{ width: 420, height: 262.5 }}><MembershipCardVisual face="front" design={design} holderName={card.holderName} planName={card.planName} cardId={card.cardId} validThru={card.validThru} coveredCount={card.coveredCount} qr={card.qr} status={card.status} /></div>
            <div id="print-back" style={{ width: 420, height: 262.5 }}><MembershipCardVisual face="back" design={design} holderName={card.holderName} planName={card.planName} cardId={card.cardId} validThru={card.validThru} coveredCount={card.coveredCount} qr={card.qr} status={card.status} /></div>
          </div>

          <div className="mt-4 flex gap-2">
            <Button onClick={downloadCard} loading={downloading} variant="primary" className="flex-1"><Download className="h-4 w-4" /> Download card (PDF)</Button>
            <Button onClick={copyVerify} variant="outline" className="flex-1"><Copy className="h-4 w-4" /> Copy link</Button>
          </div>

          {/* Design picker */}
          <div className="mt-5">
            <p className="text-sm font-semibold text-foreground">Card design</p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {CARD_DESIGNS.map((d) => {
                const active = d.id === design;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => chooseDesign(d.id)}
                    disabled={savingDesign}
                    title={d.name}
                    aria-pressed={active}
                    className={cn(
                      'relative h-11 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-background transition-all disabled:opacity-60',
                      active ? 'ring-primary' : 'ring-transparent hover:ring-border'
                    )}
                    style={{ background: d.front }}
                  >
                    {active && (
                      <span className="absolute inset-0 grid place-items-center bg-black/20">
                        <Check className="h-4 w-4 text-white" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-display font-bold text-foreground">Card details</h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              {[
                ['Card number', <span className="font-mono">{card.cardId}</span>],
                ['Plan', card.planName],
                ['Members covered', card.coveredCount],
                ['Valid till', formatDate(card.validThru)],
                ['Status', <Badge tone={card.status === 'active' ? 'success' : ['expired', 'pending'].includes(card.status) ? 'warning' : 'danger'} className="capitalize">{card.status === 'pending' ? 'Pending verification' : card.status}</Badge>],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-border pb-2.5 last:border-0">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-semibold text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-5">
            <h3 className="font-display font-bold text-foreground">How to use it</h3>
            <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>1. Visit any partner hospital, lab or pharmacy.</li>
              <li>2. Show this card (the QR code) at reception.</li>
              <li>3. They verify it instantly and apply your discount.</li>
            </ol>
            <Link to={card.verifyUrl.replace(window.location.origin, '')} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              Preview partner verification <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
