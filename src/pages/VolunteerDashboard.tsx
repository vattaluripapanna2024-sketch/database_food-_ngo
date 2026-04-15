import { useEffect, useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useStore } from '../lib/store';
import { LOCATION_OPTIONS, LOCATIONS } from '../lib/locations';
import { LocationKey, MatchSuggestion, VolunteerProfile } from '../types';
import { uid } from '../lib/id';

const PROFILE_KEY = 'foodshare_profile_volunteer_v1';

function loadProfile(): VolunteerProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as VolunteerProfile;
  } catch {
    return null;
  }
}

function saveProfile(p: VolunteerProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

export default function VolunteerDashboard() {
  const { db, suggestions, ensureVolunteerProfile, volunteerAcceptTask, updateTaskStatus } = useStore();
  const [profile, setProfile] = useState<VolunteerProfile>(() => loadProfile() ?? {
    id: uid('vol'),
    name: 'My Volunteer',
    location: LOCATIONS['Chennai - T Nagar'],
    vehicleType: 'bike',
    capacity: 25,
  });

  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const ensured = ensureVolunteerProfile(profile);
    if (ensured.id !== profile.id || ensured.name !== profile.name) {
      setProfile(ensured);
      saveProfile(ensured);
    }
  }, [ensureVolunteerProfile, profile]);

  const pendingDonations = useMemo(() => db.donations.filter((d) => d.status === 'pending'), [db.donations]);
  const openRequests = useMemo(
    () => db.requests.filter((r) => r.status === 'open' && r.fulfilledQuantity < r.requiredQuantity),
    [db.requests],
  );

  const myTasks = useMemo(() => db.tasks.filter((t) => t.volunteerId === profile.id), [db.tasks, profile.id]);
  const activeTaskByDonationId = useMemo(() => {
    const m = new Map<string, string>();
    db.tasks.forEach((task) => {
      if (task.status !== 'delivered') m.set(task.donationId, task.id);
    });
    return m;
  }, [db.tasks]);

  const topSuggestions = useMemo(() => {
    // prioritise matches near volunteer by lightly boosting close distances
    const boosted = suggestions
      .map((s) => ({
        s,
        boost: (s.distanceKm ?? 999) <= 3 ? 6 : (s.distanceKm ?? 999) <= 7 ? 3 : 0,
      }))
      .sort((a, b) => (b.s.priorityScore + b.boost) - (a.s.priorityScore + a.boost))
      .slice(0, 12)
      .map((x) => x.s);
    return boosted;
  }, [suggestions]);

  function onSaveProfile() {
    ensureVolunteerProfile(profile);
    saveProfile(profile);
    setMessage('Volunteer profile saved.');
  }

  function accept(s: MatchSuggestion) {
    setError('');
    setMessage('');
    try {
      const ensured = ensureVolunteerProfile(profile);
      volunteerAcceptTask({
        donationId: s.donation.id,
        ngoId: s.request.ngoId,
        volunteerId: ensured.id,
        requestId: s.request.id,
      });
      setMessage('Pickup task assigned successfully.');
    } catch (e: any) {
      setError(e.message || 'Unable to accept task');
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold">Volunteer Dashboard</h1>
        <p className="text-slate-600">
          View all donations + NGO requests, see priority matches (urgency + expiry + distance), accept pickup tasks, and update delivery status.
        </p>
      </header>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <span className="font-bold">Action failed.</span> {error}
        </div>
      )}
      {message && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <span className="font-bold">Success.</span> {message}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Card>
          <div className="font-extrabold">Your Volunteer Profile</div>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-bold text-slate-600 mb-1">Vehicle</div>
                <Select value={profile.vehicleType} onChange={(e) => setProfile({ ...profile, vehicleType: e.target.value as any })}>
                  <option value="bike">Bike</option>
                  <option value="car">Car</option>
                  <option value="van">Van</option>
                </Select>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-600 mb-1">Capacity</div>
                <Input
                  type="number"
                  min={1}
                  value={profile.capacity}
                  onChange={(e) => setProfile({ ...profile, capacity: Number(e.target.value) })}
                />
              </div>
            </div>
            <Button onClick={onSaveProfile}>Save Profile</Button>
            <div className="text-xs text-slate-500">
              Volunteer ID: <span className="font-mono">{profile.id}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-extrabold">Smart Allocation Suggestions</div>
              <div className="text-sm text-slate-600">
                Ranked by urgency + expiry + distance + quantity fit. Accepting a task moves donation to <b>Assigned</b>.
              </div>
            </div>
            <Badge tone="emerald">Core logic</Badge>
          </div>

          <div className="mt-4 grid md:grid-cols-2 gap-4">
            {topSuggestions.length === 0 ? (
              <div className="text-sm text-slate-600">No matches yet. Add a donation and an NGO request first.</div>
            ) : (
              topSuggestions.map((s) => (
                <div key={`${s.donation.id}-${s.request.id}`} className="rounded-2xl border border-slate-200 p-4">
                  {activeTaskByDonationId.has(s.donation.id) && <Badge tone="blue">Already assigned</Badge>}
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-extrabold">Score {s.priorityScore}</div>
                    <UrgencyBadge urgency={s.request.urgency} />
                  </div>

                  <div className="mt-2 text-sm text-slate-700">
                    <div className="font-bold">{s.donation.foodType}</div>
                    <div className="text-xs text-slate-500">
                      Qty {s.donation.quantity} • Expires {new Date(s.donation.expiryAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="mt-2 text-sm">
                    <div className="font-semibold">Donor</div>
                    <div className="text-xs text-slate-600">
                      {s.donation.donorName} • {s.donation.location.key}
                    </div>
                  </div>

                  <div className="mt-2 text-sm">
                    <div className="font-semibold">NGO</div>
                    <div className="text-xs text-slate-600">
                      {s.request.ngoName} • {s.request.location.key} • Need {Math.max(0, s.request.requiredQuantity - s.request.fulfilledQuantity)}
                    </div>
                  </div>

                  <div className="mt-2 text-xs text-slate-600">
                    Distance {s.distanceKm != null ? `${s.distanceKm}km` : 'N/A'} • {s.reason}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Button onClick={() => accept(s)} disabled={activeTaskByDonationId.has(s.donation.id)}>
                      {activeTaskByDonationId.has(s.donation.id) ? 'Assigned' : 'Accept pickup task'}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-1">
          <div className="font-extrabold">All Available Donations</div>
          <div className="mt-4 space-y-3">
            {pendingDonations.length === 0 ? (
              <div className="text-sm text-slate-600">No pending donations.</div>
            ) : (
              pendingDonations.map((d) => (
                <div key={d.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm">{d.foodType}</div>
                    <Badge tone="amber">Pending</Badge>
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    {d.donorName} • Qty {d.quantity} • {d.location.key}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Expires {new Date(d.expiryAt).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-1">
          <div className="font-extrabold">All NGO Requests</div>
          <div className="mt-4 space-y-3">
            {openRequests.length === 0 ? (
              <div className="text-sm text-slate-600">No open requests.</div>
            ) : (
              openRequests.map((r) => (
                <div key={r.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm">{r.ngoName}</div>
                    <UrgencyBadge urgency={r.urgency} />
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    {r.location.key} • Need {Math.max(0, r.requiredQuantity - r.fulfilledQuantity)} / {r.requiredQuantity}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-1">
          <div className="font-extrabold">Assigned Tasks</div>
          <div className="mt-1 text-sm text-slate-600">Update status as you complete delivery.</div>
          <div className="mt-4 space-y-3">
            {myTasks.length === 0 ? (
              <div className="text-sm text-slate-600">No tasks accepted yet.</div>
            ) : (
              myTasks.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm">Task</div>
                    <TaskStatusBadge status={t.status} />
                  </div>
                  <div className="mt-1 text-xs text-slate-500 font-mono">{t.id}</div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button tone="secondary" type="button" onClick={() => updateTaskStatus(t.id, 'picked_up')} disabled={t.status === 'delivered'}>
                      Picked Up
                    </Button>
                    <Button tone="secondary" type="button" onClick={() => updateTaskStatus(t.id, 'in_transit')} disabled={t.status === 'delivered'}>
                      In Transit
                    </Button>
                    <Button type="button" onClick={() => updateTaskStatus(t.id, 'delivered')} className="col-span-2" disabled={t.status === 'delivered'}>
                      Delivered
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function UrgencyBadge({ urgency }: { urgency: 'low' | 'medium' | 'high' }) {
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

