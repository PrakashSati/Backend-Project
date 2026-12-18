import { Palette } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { MembershipCardVisual } from '@/components/marketing/MembershipCardVisual';
import { CARD_DESIGNS } from '@/data/cardDesigns';

// Admin showcase of every membership-card theme members can choose from.
// Read-only gallery — each card is interactive (tap/hover to flip to the back).
export default function CardDesigns() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Palette className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Card designs</h1>
          <p className="text-sm text-muted-foreground">
            The {CARD_DESIGNS.length} themes members can pick for their digital card. Tap a card to see its back.
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {CARD_DESIGNS.map((d) => (
          <Card key={d.id} className="p-5">
            <MembershipCardVisual
              design={d.id}
              flippable
              holderName="Aarav Sharma"
              planName="Gold Family"
              cardId="AB-2026-7K9QXY"
              validThru="2027-07-20"
              coveredCount={4}
              status="active"
            />
            <div className="mt-4 flex items-center justify-between">
              <p className="font-display font-bold text-foreground">{d.name}</p>
              <code className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{d.id}</code>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
