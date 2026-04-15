import { DbState } from '../types';
import { uid } from './id';
import { LOCATIONS } from './locations';

const DB_KEY = 'foodshare_db_v1';

function seed(): DbState {
  const donorId = uid('donor');
  const ngoId = uid('ngo');
  const volunteerId = uid('vol');

  const now = Date.now();
  const inHours = (h: number) => new Date(now + h * 60 * 60 * 1000).toISOString();

  return {
    donors: [
      { id: donorId, name: 'Green Garden Restaurant', location: LOCATIONS['Chennai - Adyar'] },
      { id: uid('donor'), name: 'Sunrise Bakery', location: LOCATIONS['Chennai - T Nagar'] },
    ],
    ngos: [
      { id: ngoId, name: 'Hope Foundation', location: LOCATIONS['Chennai - Velachery'] },
      { id: uid('ngo'), name: 'Care & Share', location: LOCATIONS['Chennai - Anna Nagar'] },
    ],
    volunteers: [
      {
        id: volunteerId,
        name: 'Arun (Volunteer)',
        location: LOCATIONS['Chennai - T Nagar'],
        vehicleType: 'bike',
        capacity: 25,
      },
    ],
    donations: [
      {
        id: uid('don'),
        donorId,
        donorName: 'Green Garden Restaurant',
        foodType: 'Cooked Meals (Veg)',
        quantity: 30,
        location: LOCATIONS['Chennai - Adyar'],
        expiryAt: inHours(5),
        createdAt: inHours(-1),
        status: 'pending',
      },
      {
        id: uid('don'),
        donorId,
        donorName: 'Green Garden Restaurant',
        foodType: 'Bread & Pastries',
        quantity: 20,
        location: LOCATIONS['Chennai - Adyar'],
        expiryAt: inHours(12),
        createdAt: inHours(-2),
        status: 'pending',
      },
    ],
    requests: [
      {
        id: uid('req'),
        ngoId,
        ngoName: 'Hope Foundation',
        requiredQuantity: 25,
        fulfilledQuantity: 0,
        location: LOCATIONS['Chennai - Velachery'],
        urgency: 'high',
        createdAt: inHours(-3),
        status: 'open',
      },
      {
        id: uid('req'),
        ngoId: uid('ngo'),
        ngoName: 'Care & Share',
        requiredQuantity: 15,
        fulfilledQuantity: 0,
        location: LOCATIONS['Chennai - Anna Nagar'],
        urgency: 'medium',
        createdAt: inHours(-5),
        status: 'open',
      },
    ],
    tasks: [],
  };
}

export function loadDb(): DbState {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const s = seed();
    localStorage.setItem(DB_KEY, JSON.stringify(s));
    return s;
  }
  try {
    return JSON.parse(raw) as DbState;
  } catch {
    const s = seed();
    localStorage.setItem(DB_KEY, JSON.stringify(s));
    return s;
  }
}

export function saveDb(db: DbState) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDb() {
  localStorage.removeItem(DB_KEY);
}

