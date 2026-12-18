import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft, CreditCard, ShieldCheck, ShieldOff, Users2, ReceiptText, AlertTriangle, IdCard,
  CheckCircle2, XCircle, Clock, FileImage, Download, Share2,
} from 'lucide-react';
import { Card, Badge, Skeleton } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/admin/Modal';
import { StatusBadge, EmptyState, ErrorState } from '@/components/admin/primitives';
import { MembershipCardVisual } from '@/components/marketing/MembershipCardVisual';
import { api, apiGet, apiPost, apiPatch, apiError } from '@/lib/api';
import { buildCardSheet } from '@/lib/cardPdf';
import { inr, formatDate, fromNow, initials } from '@/lib/format';

const ID_LABELS = { pan: 'PAN Card', voter_id: 'Voter ID', driving_licence: 'Driving Licence', passport: 'Passport' };
const HEARD_LABELS = { agent: 'Agent / Advisor', online: 'Online / Social media', friend: 'Friend or family', others: 'Others' };

function familyLabel(f) {
  if (!f) return { name: '—', relation: '' };
  if (typeof f === 'string') return { name: f, relation: '' };
  return {
    name: f.name || f.fullName || 'Member',
    relation: f.relation || f.relationship || '',
  };
}

export default function MemberDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setData(null);
    setError('');
    apiGet(`/admin/members/${id}`)
      .then(setData)
      .catch((err) => setError(apiError(err)));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const member = data?.member;
  const isActive = member?.status === 'active';
  const nextStatus = isActive ? 'deactivated' : 'active';

  // KYC document image (auth-protected — fetched as a blob).
  const [docUrl, setDocUrl] = useState(null);
  useEffect(() => {
    if (!data?.kyc?.hasDocument) { setDocUrl(null); return; }
    let url;
    api.get(`/admin/members/${id}/kyc-document`, { responseType: 'blob' })
      .then(({ data: blob }) => { url = URL.createObjectURL(blob); setDocUrl(url); })
      .catch(() => {});
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [data, id]);

  const [kycSaving, setKycSaving] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [cardSaving, setCardSaving] = useState(false);
  const [cardDownloading, setCardDownloading] = useState(false);
  const [cardSharing, setCardSharing] = useState(false);

  // Edit member (name / mobile / email). Adding a mobile lets them get the WhatsApp card.
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', mobile: '', email: '' });
  const [editSaving, setEditSaving] = useState(false);
  const openEdit = () => {
    setEditForm({ name: member?.name || '', mobile: member?.mobile || '', email: member?.email || '' });
    setEditOpen(true);
  };
  async function saveEdit() {
    setEditSaving(true);
    try {
      await apiPatch(`/admin/members/${id}`, editForm);
      toast.success('Member updated');
      setEditOpen(false);
      load();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setEditSaving(false);
    }
  }

  // Reuses the same print-and-cut PDF the member gets on their "My Card" page.
  const cardFilename = () => `arogya-bachat-card-${data?.card?.cardId || 'member'}.pdf`;
  async function buildMemberCardPdf() {
    const front = document.getElementById('admin-print-front');
    const back = document.getElementById('admin-print-back');
    if (!front || !back) return null;
    return buildCardSheet(front, back);
  }

  async function downloadCard() {
    setCardDownloading(true);
    try {
      const pdf = await buildMemberCardPdf();
      if (!pdf) return;
      pdf.save(cardFilename());
      toast.success('Card downloaded (front + back)');
    } catch {
      toast.error('Could not download the card. Please try again.');
    } finally {
      setCardDownloading(false);
    }
  }

  async function shareCard() {
    setCardSharing(true);
    try {
      const pdf = await buildMemberCardPdf();
      if (!pdf) return;
      const filename = cardFilename();
      const file = new File([pdf.output('blob')], filename, { type: 'application/pdf' });

      // On phones/tablets the OS share sheet drops the PDF straight into WhatsApp.
      // Desktop browsers can't share files, so download it and open the member's
      // WhatsApp chat — the admin then attaches the just-saved PDF.
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Arogya Bachat membership card',
          text: `Arogya Bachat membership card — ${data.card.cardId}`,
        });
      } else {
        pdf.save(filename);
        const digits = String(member?.mobile || '').replace(/\D/g, '').slice(-10);
        const text = encodeURIComponent(
          `Hi ${member?.name || ''}, here is your Arogya Bachat membership card (${data.card.cardId}). The card PDF is attached.`
        );
        window.open(digits ? `https://wa.me/91${digits}?text=${text}` : `https://wa.me/?text=${text}`, '_blank', 'noopener');
        toast.success('Card saved — attach it in the WhatsApp chat that just opened');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') toast.error('Could not share the card. Please try again.');
    } finally {
      setCardSharing(false);
    }
  }

  async function reviewKyc(action) {
    setKycSaving(true);
    try {
      await apiPost(`/admin/members/${id}/kyc`, { action, reason: rejectReason.trim() || undefined });
      toast.success(action === 'approve' ? 'KYC approved — card activated' : 'KYC rejected');
      setRejectOpen(false);
      setRejectReason('');
      load();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setKycSaving(false);
    }
  }

  async function setCardStatus(status) {
    if (!data?.membership?.id) return;
    setCardSaving(true);
    try {
      await apiPatch(`/admin/memberships/${data.membership.id}/status`, { status });
      toast.success(status === 'active' ? 'Card activated' : 'Card suspended');
      load();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setCardSaving(false);
    }
  }

  async function confirmToggle() {
    setSaving(true);
    try {
      await apiPatch(`/admin/members/${id}/status`, {
        status: nextStatus,
        reason: reason.trim() || undefined,
      });
      toast.success(isActive ? 'Member deactivated' : 'Member activated');
      setConfirmOpen(false);
      setReason('');
      load();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Button to="/admin/members" variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to members
        </Button>
      </div>

      {error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : !data ? (
        <MemberDetailSkeleton />
      ) : !member ? (
        <Card><EmptyState title="Member not found" message="This member may have been removed." /></Card>
      ) : (
        <>
          {/* Header / identity */}
          <Card className="p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent font-display text-lg font-bold text-white">
                  {initials(member.name) || '?'}
                </span>
                <div className="min-w-0">
                  <h1 className="font-display text-2xl font-bold text-foreground">{member.name || 'Unnamed member'}</h1>
                  <p className="truncate text-sm text-muted-foreground">{member.email || '—'}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge status={member.status} />
                    {member.role === 'admin' && <Badge tone="gold">Admin</Badge>}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" onClick={openEdit}>Edit</Button>
                <Button
                  variant={isActive ? 'danger' : 'primary'}
                  onClick={() => setConfirmOpen(true)}
                >
                  {isActive ? <><ShieldOff className="h-4 w-4" /> Deactivate</> : <><ShieldCheck className="h-4 w-4" /> Activate</>}
                </Button>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* Profile */}
            <Card className="p-6">
              <h2 className="font-display text-base font-bold text-foreground">Profile</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Row label="Mobile" value={member.mobile} />
                <Row label="City" value={member.city} />
                <Row label="State" value={member.state} />
                <Row label="Address" value={member.address} />
                <Row label="Role" value={member.role ? member.role[0].toUpperCase() + member.role.slice(1) : null} />
                <Row label="Heard about us" value={data.source?.heardFrom ? (HEARD_LABELS[data.source.heardFrom] || data.source.heardFrom) : null} />
                <Row label="Agent code" value={data.source?.agentCode ? <span className="font-mono">{data.source.agentCode}</span> : null} />
                <Row label="Joined" value={formatDate(member.createdAt)} />
              </dl>
            </Card>

            {/* Membership */}
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h2 className="font-display text-base font-bold text-foreground">Membership</h2>
              </div>
              {!data.membership ? (
                <p className="mt-4 text-sm text-muted-foreground">No active membership.</p>
              ) : (
                <div className="mt-4 space-y-3 text-sm">
                  <Row label="Plan" value={data.membership.planName} />
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd><StatusBadge status={data.membership.status} /></dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-muted-foreground">Valid thru</dt>
                    <dd className="text-right font-medium text-foreground">
                      {formatDate(data.membership.validThru)}
                      {data.membership.validThru && (
                        <span className="block text-xs font-normal text-muted-foreground">{fromNow(data.membership.validThru)}</span>
                      )}
                    </dd>
                  </div>

                  <div className="pt-2">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <Users2 className="h-3.5 w-3.5" /> Family members
                    </p>
                    {(data.membership.familyMembers?.length ?? 0) === 0 ? (
                      <p className="text-sm text-muted-foreground">No family members added.</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {data.membership.familyMembers.map((f, i) => {
                          const { name, relation } = familyLabel(f);
                          return (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                                {initials(name) || (i + 1)}
                              </span>
                              <span className="text-foreground">{name}</span>
                              {relation && <span className="text-xs text-muted-foreground">· {relation}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Card */}
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <IdCard className="h-5 w-5 text-primary" />
                <h2 className="font-display text-base font-bold text-foreground">Health card</h2>
              </div>
              {!data.card ? (
                <p className="mt-4 text-sm text-muted-foreground">No card issued yet.</p>
              ) : (
                <>
                  <div className="mt-4 rounded-xl border border-border bg-gradient-to-br from-primary/[0.06] to-accent/[0.04] p-4">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <CreditCard className="h-3.5 w-3.5" /> Card ID
                    </p>
                    <p className="mt-1 font-display text-lg font-bold tracking-wide text-foreground">{data.card.cardId}</p>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Valid thru <span className="font-medium text-foreground">{formatDate(data.card.validThru)}</span>
                    </p>
                  </div>

                  {/* Download the print-and-cut PDF, or share it to the member on WhatsApp. */}
                  <div className="mt-3 flex gap-2">
                    <Button onClick={downloadCard} loading={cardDownloading} variant="primary" size="sm" className="flex-1">
                      <Download className="h-4 w-4" /> Download
                    </Button>
                    <Button onClick={shareCard} loading={cardSharing} variant="outline" size="sm" className="flex-1">
                      <Share2 className="h-4 w-4" /> Share
                    </Button>
                  </div>

                  {/* Hidden flat faces captured for the front + back PDF.
                      Explicit CR80 pixel size (ratio 1.6) so the capture never
                      clips the rounded bottom (html-to-image mis-measures
                      aspect-ratio boxes). */}
                  <div aria-hidden className="pointer-events-none fixed left-[-9999px] top-0 space-y-4">
                    <div id="admin-print-front" style={{ width: 420, height: 262.5 }}><MembershipCardVisual face="front" design={data.card.design} holderName={data.card.holderName} planName={data.card.planName} cardId={data.card.cardId} validThru={data.card.validThru} coveredCount={data.card.coveredCount} qr={data.card.qr} status={data.card.status} /></div>
                    <div id="admin-print-back" style={{ width: 420, height: 262.5 }}><MembershipCardVisual face="back" design={data.card.design} holderName={data.card.holderName} planName={data.card.planName} cardId={data.card.cardId} validThru={data.card.validThru} coveredCount={data.card.coveredCount} qr={data.card.qr} status={data.card.status} /></div>
                  </div>
                </>
              )}

              {/* Manual card control — activate / suspend */}
              {data.card && data.membership && (
                <div className="mt-4 space-y-2">
                  {data.membership.rawStatus === 'pending_activation' && (
                    <>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-amber-600"><Clock className="h-3.5 w-3.5" /> Awaiting activation after KYC verification</p>
                      <Button onClick={() => setCardStatus('active')} loading={cardSaving} className="w-full">
                        <CheckCircle2 className="h-4 w-4" /> Activate card
                      </Button>
                    </>
                  )}
                  {data.membership.rawStatus === 'active' && (
                    <Button onClick={() => setCardStatus('suspended')} loading={cardSaving} variant="danger" className="w-full">
                      <ShieldOff className="h-4 w-4" /> Suspend card
                    </Button>
                  )}
                  {data.membership.rawStatus === 'suspended' && (
                    <Button onClick={() => setCardStatus('active')} loading={cardSaving} className="w-full">
                      <ShieldCheck className="h-4 w-4" /> Reactivate card
                    </Button>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* KYC verification */}
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileImage className="h-5 w-5 text-primary" />
                <h2 className="font-display text-base font-bold text-foreground">KYC verification</h2>
                {data.kyc && <StatusBadge status={data.kyc.status} />}
              </div>
              {data.kyc?.status === 'submitted' && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => reviewKyc('approve')} loading={kycSaving}>
                    <CheckCircle2 className="h-4 w-4" /> Approve & activate card
                  </Button>
                  <Button variant="danger" onClick={() => setRejectOpen(true)} disabled={kycSaving}>
                    <XCircle className="h-4 w-4" /> Reject
                  </Button>
                </div>
              )}
            </div>

            {!data.kyc ? (
              <p className="mt-4 text-sm text-muted-foreground">No KYC submitted yet — the member completes it before their first purchase.</p>
            ) : (
              <div className="mt-5">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <Row label="Full name (on ID)" value={data.kyc.fullName} />
                  <Row label="Date of birth" value={formatDate(data.kyc.dob)} />
                  <Row label="Gender" value={data.kyc.gender} />
                  <Row label="Aadhaar number" value={data.kyc.aadhaar ? <span className="font-mono">{data.kyc.aadhaar}</span> : <span className="text-muted-foreground">Not provided</span>} />
                  {data.kyc.idType && <Row label="ID type" value={ID_LABELS[data.kyc.idType] || data.kyc.idType} />}
                  {data.kyc.idNumber && <Row label="ID number" value={<span className="font-mono">{data.kyc.idNumber}</span>} />}
                  <Row label="PIN code" value={data.kyc.pincode} />
                  <Row label="City / State" value={[data.kyc.city, data.kyc.state].filter(Boolean).join(', ')} />
                  <Row label="Submitted" value={formatDate(data.kyc.submittedAt)} />
                  <div className="sm:col-span-2"><Row label="Address" value={data.kyc.address} /></div>
                  {data.kyc.status === 'rejected' && data.kyc.rejectReason && (
                    <div className="rounded-xl border border-danger/25 bg-danger/[0.06] p-3 text-danger sm:col-span-2">Rejected: {data.kyc.rejectReason}</div>
                  )}
                  {data.kyc.status === 'approved' && (
                    <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/[0.06] p-3 text-success sm:col-span-2">
                      <CheckCircle2 className="h-4 w-4" /> Approved on {formatDate(data.kyc.reviewedAt)}
                    </div>
                  )}
                </dl>
              </div>
            )}
          </Card>

          {/* Orders */}
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border p-5">
              <ReceiptText className="h-5 w-5 text-primary" />
              <h2 className="font-display text-base font-bold text-foreground">Order history</h2>
            </div>
            {(data.orders?.length ?? 0) === 0 ? (
              <EmptyState icon={ReceiptText} title="No orders yet" message="Purchases will appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="px-5 py-3 font-semibold">Date</th>
                      <th className="px-5 py-3 font-semibold">Plan</th>
                      <th className="px-5 py-3 font-semibold">Amount</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map((o) => (
                      <tr key={o.id} className="border-t border-border">
                        <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{formatDate(o.createdAt)}</td>
                        <td className="px-5 py-3 font-medium text-foreground">{o.planName || '—'}</td>
                        <td className="px-5 py-3 font-semibold text-foreground">{inr(o.totalRupees ?? 0)}</td>
                        <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {/* Activate / deactivate confirmation */}
      <Modal
        open={confirmOpen}
        onClose={() => (saving ? null : setConfirmOpen(false))}
        title={isActive ? 'Deactivate member?' : 'Activate member?'}
      >
        {isActive ? (
          <div className="flex items-start gap-3 rounded-xl border border-danger/25 bg-danger/[0.06] p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
            <p className="text-sm text-foreground">
              This <span className="font-semibold">suspends their card at partners</span> — they will no longer receive
              membership discounts until reactivated.
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success/[0.06] p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            <p className="text-sm text-foreground">
              This restores the member&apos;s card so it works at partners again.
            </p>
          </div>
        )}

        <div className="mt-4">
          <Field label="Reason" hint="Optional — recorded on the member's account for audit.">
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={isActive ? 'e.g. Payment reversed / policy violation' : 'e.g. Payment cleared / reinstated'}
              className="min-h-[90px]"
            />
          </Field>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={saving}>Cancel</Button>
          <Button variant={isActive ? 'danger' : 'primary'} onClick={confirmToggle} loading={saving}>
            {isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </Modal>

      {/* Edit member */}
      <Modal open={editOpen} onClose={() => (editSaving ? null : setEditOpen(false))} title="Edit member">
        <div className="space-y-4">
          <Field label="Full name">
            <Input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} placeholder="Member name" />
          </Field>
          <Field label="Mobile number" hint="10-digit Indian mobile — needed to receive the WhatsApp card.">
            <Input value={editForm.mobile} onChange={(e) => setEditForm((f) => ({ ...f, mobile: e.target.value }))} placeholder="9XXXXXXXXX" inputMode="numeric" maxLength={10} />
          </Field>
          <Field label="Email" hint="Used for email notifications.">
            <Input value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} placeholder="name@example.com" type="email" />
          </Field>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setEditOpen(false)} disabled={editSaving}>Cancel</Button>
          <Button variant="primary" onClick={saveEdit} loading={editSaving}>Save changes</Button>
        </div>
      </Modal>

      {/* Reject KYC */}
      <Modal open={rejectOpen} onClose={() => (kycSaving ? null : setRejectOpen(false))} title="Reject KYC?">
        <p className="text-sm text-muted-foreground">The member will see this reason and can resubmit corrected details.</p>
        <div className="mt-4">
          <Field label="Reason" required>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. ID photo unreadable / details don't match the document"
              className="min-h-[90px]"
            />
          </Field>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setRejectOpen(false)} disabled={kycSaving}>Cancel</Button>
          <Button variant="danger" onClick={() => reviewKyc('reject')} loading={kycSaving}>Reject KYC</Button>
        </div>
      </Modal>
    </div>
  );
}

function Row({ label, value }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground">{value}</dd>
    </div>
  );
}

function MemberDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-28 rounded-2xl" />
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
      </div>
      <Skeleton className="h-48 rounded-2xl" />
    </div>
  );
}
