import { FormEvent, useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useStore } from '../lib/store';
import { LOCATION_OPTIONS, LOCATIONS } from '../lib/locations';
import { LocationKey, NgoProfile, Urgency } from '../types';
import { uid } from '../lib/id';

const PROFILE_KEY = 'foodshare_profile_ngo_v1';

function loadProfile(): NgoProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as NgoProfile;
  } catch {
    return null;
  }
}

function saveProfile(p: NgoProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

export default function NgoDashboard() {
  const { db, createRequest, ngoRejectDonation } = useStore();
  const [profile, setProfile] = useState<NgoProfile>(() => loadProfile() ?? {
    id: uid('ngo'),
    name: 'My NGO',
    location: LOCATIONS['Chennai - Velachery'],
  });

  const myRequests = useMemo(() => db.requests.filter((r) => r.ngoId === profile.id), [db.requests, profile.id]);
  const myAssignedTasks = useMemo(() => {
    const myReqIds = new Set(myRequests.map((r) => r.id));
    return db.tasks.filter((t) => myReqIds.has(t.requestId));
  }, [db.tasks, myRequests]);

  const incomingDonations = useMemo(() => {
    // "incoming" = pending donations in same city, not rejected, regardless of donor
    return db.donations
      .filter((d) => d.status === 'pending')
      .filter((d) => d.location.city.toLowerCase() === profile.location.city.toLowerCase())
      .slice(0, 30);
  }, [db.donations, profile.location.city]);

  const [form, setForm] = useState({
    requiredQuantity: 25,
    urgency: 'high' as Urgency,
    locationKey: profile.location.key as LocationKey,
  });

  function onSaveProfile() {
    saveProfile(profile);
  }

  function onSubmitRequest(e: FormEvent) {
    e.preventDefault();
    const location = LOCATIONS[form.locationKey];
    createRequest({
      ngoId: profile.id,
      ngoName: profile.name,
      requiredQuantity: Number(form.requiredQuantity),
      location,
      urgency: form.urgency,
    });
    setForm((f) => ({ ...f, requiredQuantity: 20, urgency: 'high' }));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold">NGO Dashboard</h1>
        <p className="text-slate-600">Create requests, review incoming donations, and track assigned volunteers.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Card>
          <div className="font-extrabold">Your NGO Profile</div>
          <div className="mt-4 space-y-3">
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">NGO name</div>
              <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">Location</div>
              <Select
                value={profile.location.key}
                onChange={(e) => setProfile({ ...profile, location: LOCATIONS[e.target.value as LocationKey] })}
              >
                {LOCATION_OPTIONS.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.key}
                  </option>
                ))}
              </Select>
            </div>
            <Button onClick={onSaveProfile}>Save Profile</Button>
            <div className="text-xs text-slate-500">
              NGO ID: <span className="font-mono">{profile.id}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-extrabold">Create Food Request</div>
              <div className="text-sm text-slate-600">Required quantity, location, and urgency.</div>
            </div>
            <Badge tone="emerald">Working logic</Badge>
          </div>

          <form onSubmit={onSubmitRequest} className="mt-5 grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">Required quantity</div>
              <Input
                required
                type="number"
                min={1}
                value={form.requiredQuantity}
                onChange={(e) => setForm({ ...form, requiredQuantity: Number(e.target.value) })}
              />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">Urgency</div>
              <Select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value as Urgency })}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <div className="text-xs font-bold text-slate-600 mb-1">Location</div>
              <Select value={form.locationKey} onChange={(e) => setForm({ ...form, locationKey: e.target.value as LocationKey })}>
                {LOCATION_OPTIONS.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.key}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit">Submit Request</Button>
            </div>
          </form>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Card>
          <div className="font-extrabold">Incoming Donations (same city)</div>
          <div className="mt-1 text-sm text-slate-600">
            NGOs can reject unsuitable donations. Matching/assignment happens in the Volunteer dashboard.
          </div>
          <div className="mt-4 space-y-3">
            {incomingDonations.length === 0 ? (
              <div className="text-sm text-slate-600">No pending donations right now.</div>
            ) : (
              incomingDonations.map((d) => (
                <div key={d.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold">{d.foodType}</div>
                    <Badge tone="amber">Pending</Badge>
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    From <span className="font-semibold text-slate-900">{d.donorName}</span> • Qty{' '}
                    <span className="font-semibold text-slate-900">{d.quantity}</span> • {d.location.key}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Expires {new Date(d.expiryAt).toLocaleString()}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button tone="secondary" type="button" onClick={() => ngoRejectDonation(d.id)}>
                      Reject
                    </Button>
                    <div className="text-xs text-slate-500">Reject hides it from volunteer matching.</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="font-extrabold">Your Requests</div>
            <div className="mt-4 space-y-3">
              {myRequests.length === 0 ? (
                <div className="text-sm text-slate-600">No requests yet.</div>
              ) : (
                myRequests.map((r) => {
                  const remaining = Math.max(0, r.requiredQuantity - r.fulfilledQuantity);
                  return (
                    <div key={r.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-bold">{r.location.key}</div>
                        <UrgencyBadge urgency={r.urgency} />
                      </div>
                      <div className="mt-1 text-sm text-slate-600">
                        Needed <span className="font-semibold text-slate-900">{r.requiredQuantity}</span> • Remaining{' '}
                        <span className="font-semibold text-slate-900">{remaining}</span> • Status{' '}
                        <span className="font-semibold text-slate-900">{r.status}</span>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">Created {new Date(r.createdAt).toLocaleString()}</div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          <Card>
            <div className="font-extrabold">Assigned Volunteers</div>
            <div className="mt-1 text-sm text-slate-600">Tasks linked to your requests.</div>
            <div className="mt-4 space-y-3">
              {myAssignedTasks.length === 0 ? (
                <div className="text-sm text-slate-600">No volunteer tasks assigned yet.</div>
              ) : (
                myAssignedTasks.map((t) => (
                  <div key={t.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold">{t.volunteerName}</div>
                      <TaskStatusBadge status={t.status} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      Task <span className="font-mono">{t.id}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  if (urgency === 'high') return <Badge tone="rose">High</Badge>;
  if (urgency === 'medium') return <Badge tone="amber">Medium</Badge>;
  return <Badge tone="slate">Low</Badge>;
}

function TaskStatusBadge({ status }: { status: 'assigned' | 'picked_up' | 'in_transit' | 'delivered' }) {
  if (status === 'assigned') return <Badge tone="blue">Assigned</Badge>;
  if (status === 'picked_up') return <Badge tone="amber">Picked Up</Badge>;
  if (status === 'in_transit') return <Badge tone="purple">In Transit</Badge>;
  return <Badge tone="emerald">Delivered</Badge>;
}

