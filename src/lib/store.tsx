import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { DbState, Donation, DonorProfile, DeliveryTask, MatchSuggestion, NgoProfile, NgoRequest, VolunteerProfile } from '../types';
import { loadDb, resetDb, saveDb } from './db';
import { uid } from './id';
import { suggestMatches } from './allocation';
import { LOCATIONS } from './locations';

type Store = {
  db: DbState;
  stats: { meals: number; ngos: number; volunteers: number };
  suggestions: MatchSuggestion[];

  upsertDonorProfile: (p: DonorProfile) => void;
  upsertNgoProfile: (p: NgoProfile) => void;
  upsertVolunteerProfile: (p: VolunteerProfile) => void;
  ensureVolunteerProfile: (candidate?: VolunteerProfile) => VolunteerProfile;

  createDonation: (donation: Omit<Donation, 'id' | 'createdAt' | 'status'>) => void;
  createRequest: (req: Omit<NgoRequest, 'id' | 'createdAt' | 'fulfilledQuantity' | 'status'>) => void;

  ngoRejectDonation: (donationId: string) => void;

  volunteerAcceptTask: (input: {
    donationId: string;
    ngoId: string;
    volunteerId: string;
    requestId?: string;
  }) => DeliveryTask;
  updateTaskStatus: (taskId: string, status: DeliveryTask['status']) => void;

  reset: () => void;
};

const StoreCtx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DbState>(() => loadDb());

  const persist = useCallback((next: DbState) => {
    setDb(next);
    saveDb(next);
  }, []);

  const suggestions = useMemo(() => suggestMatches(db.donations, db.requests), [db.donations, db.requests]);

  const stats = useMemo(() => {
    const meals = db.tasks.filter((t) => t.status === 'delivered').length * 20 + db.donations.filter((d) => d.status === 'delivered').length * 5;
    return { meals, ngos: db.ngos.length, volunteers: db.volunteers.length };
  }, [db.donations, db.ngos.length, db.tasks, db.volunteers.length]);

  const upsertDonorProfile = useCallback(
    (p: DonorProfile) => {
      const next = { ...db, donors: upsertById(db.donors, p) };
      persist(next);
    },
    [db, persist],
  );

  const upsertNgoProfile = useCallback(
    (p: NgoProfile) => {
      const next = { ...db, ngos: upsertById(db.ngos, p) };
      persist(next);
    },
    [db, persist],
  );

  const upsertVolunteerProfile = useCallback(
    (p: VolunteerProfile) => {
      const next = { ...db, volunteers: upsertById(db.volunteers, p) };
      persist(next);
    },
    [db, persist],
  );

  const ensureVolunteerProfile = useCallback(
    (candidate?: VolunteerProfile) => {
      if (candidate) {
        const existing = db.volunteers.find((v) => v.id === candidate.id);
        if (existing) return existing;
        const next = { ...db, volunteers: upsertById(db.volunteers, candidate) };
        persist(next);
        return candidate;
      }

      if (db.volunteers[0]) return db.volunteers[0];

      const fallback: VolunteerProfile = {
        id: uid('vol'),
        name: 'Default Volunteer',
        location: LOCATIONS['Chennai - T Nagar'],
        vehicleType: 'bike',
        capacity: 20,
      };
      const next = { ...db, volunteers: [fallback] };
      persist(next);
      return fallback;
    },
    [db, persist],
  );

  const createDonation = useCallback(
    (donation: Omit<Donation, 'id' | 'createdAt' | 'status'>) => {
      const nextDonation: Donation = {
        ...donation,
        id: uid('don'),
        createdAt: new Date().toISOString(),
        status: 'pending',
      };
      persist({ ...db, donations: [nextDonation, ...db.donations] });
    },
    [db, persist],
  );

  const createRequest = useCallback(
    (req: Omit<NgoRequest, 'id' | 'createdAt' | 'fulfilledQuantity' | 'status'>) => {
      const nextReq: NgoRequest = {
        ...req,
        id: uid('req'),
        createdAt: new Date().toISOString(),
        fulfilledQuantity: 0,
        status: 'open',
      };
      persist({ ...db, requests: [nextReq, ...db.requests] });
    },
    [db, persist],
  );

  const ngoRejectDonation = useCallback(
    (donationId: string) => {
      const next = {
        ...db,
        donations: db.donations.map((d) =>
          d.id === donationId && d.status === 'pending' ? { ...d, status: 'rejected' as const } : d,
        ),
      };
      persist(next);
    },
    [db, persist],
  );

  const volunteerAcceptTask = useCallback(
    (input: { donationId: string; ngoId: string; volunteerId: string; requestId?: string }) => {
      const volunteer = ensureVolunteerProfile(db.volunteers.find((v) => v.id === input.volunteerId));

      const donation = db.donations.find((d) => d.id === input.donationId);
      if (!donation) throw new Error('Donation not found');
      if (donation.status !== 'pending') throw new Error('Donation is not available');

      const request =
        db.requests.find((r) => r.id === input.requestId) ??
        db.requests
          .filter((r) => r.ngoId === input.ngoId && r.status === 'open')
          .sort((a, b) => Number(b.urgency === 'high') - Number(a.urgency === 'high'))[0];

      if (!request) throw new Error('NGO request not found');
      if (request.ngoId !== input.ngoId) throw new Error('Request NGO mismatch');
      if (request.status !== 'open') throw new Error('Request is not open');
      if (request.fulfilledQuantity >= request.requiredQuantity) throw new Error('Request already fulfilled');

      const existingTaskForDonation = db.tasks.find((t) => t.donationId === donation.id && t.status !== 'delivered');
      if (existingTaskForDonation) throw new Error('Pickup task already assigned for this donation');

      const task: DeliveryTask = {
        id: uid('task'),
        donationId: input.donationId,
        requestId: request.id,
        ngoId: input.ngoId,
        volunteerId: volunteer.id,
        volunteerName: volunteer.name,
        status: 'assigned' as const,
        createdAt: new Date().toISOString(),
      };

      const next: DbState = {
        ...db,
        tasks: [task, ...db.tasks],
        donations: db.donations.map((d) =>
          d.id === input.donationId ? { ...d, status: 'assigned' as const, assignedTaskId: task.id } : d,
        ),
      };

      persist(next);
      return task;
    },
    [db, ensureVolunteerProfile, persist],
  );

  const updateTaskStatus = useCallback(
    (taskId: string, status: DeliveryTask['status']) => {
      const task = db.tasks.find((t) => t.id === taskId);
      if (!task) return;

      const nextTasks = db.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const base = { ...t, status };
        if (status === 'picked_up') return { ...base, pickedUpAt: t.pickedUpAt ?? new Date().toISOString() };
        if (status === 'delivered') return { ...base, deliveredAt: t.deliveredAt ?? new Date().toISOString() };
        return base;
      });

      let nextDonations = db.donations;
      let nextRequests = db.requests;

      if (status === 'delivered') {
        const donation = db.donations.find((d) => d.id === task.donationId);
        const request = db.requests.find((r) => r.id === task.requestId);
        if (donation && request) {
          const remainingNeed = Math.max(0, request.requiredQuantity - request.fulfilledQuantity);
          const deliveredQty = Math.min(donation.quantity, remainingNeed);
          nextDonations = db.donations.map((d) => (d.id === donation.id ? { ...d, status: 'delivered' } : d));
          nextRequests = db.requests.map((r) => {
            if (r.id !== request.id) return r;
            const fulfilledQuantity = Math.min(r.requiredQuantity, r.fulfilledQuantity + deliveredQty);
            const nextStatus = fulfilledQuantity >= r.requiredQuantity ? 'fulfilled' : r.status;
            return { ...r, fulfilledQuantity, status: nextStatus };
          });
        }
      }

      persist({ ...db, tasks: nextTasks, donations: nextDonations, requests: nextRequests });
    },
    [db, persist],
  );

  const reset = useCallback(() => {
    resetDb();
    const fresh = loadDb();
    setDb(fresh);
  }, []);

  const value: Store = {
    db,
    stats,
    suggestions,
    upsertDonorProfile,
    upsertNgoProfile,
    upsertVolunteerProfile,
    ensureVolunteerProfile,
    createDonation,
    createRequest,
    ngoRejectDonation,
    volunteerAcceptTask,
    updateTaskStatus,
    reset,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('StoreProvider missing');
  return ctx;
}

function upsertById<T extends { id: string }>(arr: T[], item: T) {
  const idx = arr.findIndex((x) => x.id === item.id);
  if (idx === -1) return [item, ...arr];
  const next = arr.slice();
  next[idx] = item;
  return next;
}

