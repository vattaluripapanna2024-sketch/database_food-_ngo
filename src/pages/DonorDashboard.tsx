import { FormEvent, useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { LOCATION_OPTIONS, LOCATIONS } from '../lib/locations';
import { useStore } from '../lib/store';
import { DonorProfile, LocationKey } from '../types';
import { uid } from '../lib/id';

const PROFILE_KEY = 'foodshare_profile_donor_v1';

function loadProfile(): DonorProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DonorProfile;
  } catch {
    return null;
  }
}

function saveProfile(p: DonorProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

export default function DonorDashboard() {
  const { db, createDonation, suggestions } = useStore();
  const [profile, setProfile] = useState<DonorProfile>(() => loadProfile() ?? {
    id: uid('donor'),
    name: 'My Donor',
    location: LOCATIONS['Chennai - Adyar'],
  });

  const myDonations = useMemo(() => db.donations.filter((d) => d.donorId === profile.id), [db.donations, profile.id]);

  const [form, setForm] = useState({
    foodType: 'Cooked Meals (Veg)',
    quantity: 20,
    locationKey: profile.location.key as LocationKey,
    expiryLocal: '',
  });

  const suggestedForMe = useMemo(
    () => suggestions.filter((s) => s.donation.donorId === profile.id).slice(0, 5),
    [profile.id, suggestions],
  );

  function onSaveProfile() {
    saveProfile(profile);
  }

  function onSubmitDonation(e: FormEvent) {
    e.preventDefault();
    const expiryAt = form.expiryLocal ? new Date(form.expiryLocal).toISOString() : new Date(Date.now() + 6 * 3600_000).toISOString();
    const location = LOCATIONS[form.locationKey];

    createDonation({
      donorId: profile.id,
      donorName: profile.name,
      foodType: form.foodType,
      quantity: Number(form.quantity),
      location,
      expiryAt,
    });

    setForm((f) => ({ ...f, foodType: '', quantity: 10, expiryLocal: '' }));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold">Donor Dashboard</h1>
        <p className="text-slate-600">Add donations and track status (Pending → Assigned → Delivered).</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-1">
          <div className="font-extrabold">Your Donor Profile</div>
          <div className="mt-4 space-y-3">
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">Name</div>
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
              Profile is saved locally (no login). Your donor ID: <span className="font-mono">{profile.id}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-extrabold">Add Food Donation</div>
              <div className="text-sm text-slate-600">Food type, quantity, location, and expiry time.</div>
            </div>
            <Badge tone="emerald">No auth</Badge>
          </div>

          <form onSubmit={onSubmitDonation} className="mt-5 grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <div className="text-xs font-bold text-slate-600 mb-1">Food type</div>
              <Input
                required
                placeholder="e.g. Cooked Rice & Dal"
                value={form.foodType}
                onChange={(e) => setForm({ ...form, foodType: e.target.value })}
              />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">Quantity (meals/packs)</div>
              <Input
                required
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
              />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600 mb-1">Pickup location</div>
              <Select value={form.locationKey} onChange={(e) => setForm({ ...form, locationKey: e.target.value as LocationKey })}>
                {LOCATION_OPTIONS.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.key}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <div className="text-xs font-bold text-slate-600 mb-1">Expiry time</div>
              <Input type="datetime-local" value={form.expiryLocal} onChange={(e) => setForm({ ...form, expiryLocal: e.target.value })} />
              <div className="mt-1 text-xs text-slate-500">If empty, defaults to +6 hours.</div>
            </div>
            <div className="md:col-span-2">
              <Button type="submit">Submit Donation</Button>
            </div>
          </form>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2">
          <div className="font-extrabold">Your Submitted Donations</div>
          <div className="mt-4 space-y-3">
            {myDonations.length === 0 ? (
              <div className="text-sm text-slate-600">No donations yet. Add one above.</div>
            ) : (
              myDonations.map((d) => (
                <div key={d.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold">{d.foodType}</div>
                    <DonationStatusBadge status={d.status} />
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    Qty <span className="font-semibold text-slate-900">{d.quantity}</span> • {d.location.key} • Expires{' '}
                    {new Date(d.expiryAt).toLocaleString()}
                  </div>
                  {d.assignedTaskId && (
                    <div className="mt-2 text-xs text-slate-500">
                      Assigned task: <span className="font-mono">{d.assignedTaskId}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-1">
          <div className="font-extrabold">Matching preview</div>
          <div className="mt-1 text-sm text-slate-600">Top matches for your pending donations.</div>
          <div className="mt-4 space-y-3">
            {suggestedForMe.length === 0 ? (
              <div className="text-sm text-slate-600">No match suggestions yet.</div>
            ) : (
              suggestedForMe.map((s) => (
                <div key={`${s.donation.id}-${s.request.id}`} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold">Score {s.priorityScore}</div>
                    <Badge tone="purple">{s.request.urgency}</Badge>
                  </div>
                  <div className="mt-2 text-sm text-slate-700">
                    <div className="font-semibold">{s.request.ngoName}</div>
                    <div className="text-xs text-slate-500">
                      {s.donation.location.area} → {s.request.location.area} {s.distanceKm != null ? `(~${s.distanceKm}km)` : ''}
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-slate-600">{s.reason}</div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function DonationStatusBadge({ status }: { status: 'pending' | 'assigned' | 'delivered' | 'rejected' }) {
  if (status === 'pending') return <Badge tone="amber">Pending</Badge>;
  if (status === 'assigned') return <Badge tone="blue">Assigned</Badge>;
  if (status === 'delivered') return <Badge tone="emerald">Delivered</Badge>;
  return <Badge tone="rose">Rejected</Badge>;
}

