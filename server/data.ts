import bcrypt from 'bcryptjs';
import { Delivery, Donation, NGORequest, User, VolunteerProfile } from './types';

let nextIds = {
  user: 4,
  donation: 4,
  request: 4,
  volunteer: 2,
  delivery: 1,
};

const password_hash = bcrypt.hashSync('pass123', 8);

export const users: User[] = [
  {
    user_id: 1,
    name: 'Sree Lakshmi Foods',
    email: 'donor@foodshare.local',
    password_hash,
    role: 'donor',
    city: 'Chennai',
    area: 'Adyar',
    address: '12 Gandhi Nagar, Adyar',
    pincode: '600020',
  },
  {
    user_id: 2,
    name: 'Hope Child Care NGO',
    email: 'ngo@foodshare.local',
    password_hash,
    role: 'ngo',
    city: 'Chennai',
    area: 'T Nagar',
    address: '44 Pondy Bazaar Road',
    pincode: '600017',
  },
  {
    user_id: 3,
    name: 'Ravi Kumar',
    email: 'volunteer@foodshare.local',
    password_hash,
    role: 'volunteer',
    city: 'Chennai',
    area: 'Velachery',
    address: '88 100ft Bypass Road',
    pincode: '600042',
  },
];

export const donations: Donation[] = [
  {
    donation_id: 1,
    donor_id: 1,
    food_name: 'Vegetable Meals',
    food_type: 'veg',
    quantity: 80,
    expiry_time: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    pickup_address: '12 Gandhi Nagar, Adyar',
    city: 'Chennai',
    area: 'Adyar',
    special_notes: 'Contains nuts',
    status: 'pending',
  },
  {
    donation_id: 2,
    donor_id: 1,
    food_name: 'Rice and Curry',
    food_type: 'veg',
    quantity: 40,
    expiry_time: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    pickup_address: '12 Gandhi Nagar, Adyar',
    city: 'Chennai',
    area: 'Adyar',
    special_notes: 'No onion',
    status: 'pending',
  },
  {
    donation_id: 3,
    donor_id: 1,
    food_name: 'Egg Biryani',
    food_type: 'non-veg',
    quantity: 35,
    expiry_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    pickup_address: '12 Gandhi Nagar, Adyar',
    city: 'Chennai',
    area: 'Adyar',
    status: 'pending',
  },
];

export const ngoRequests: NGORequest[] = [
  {
    request_id: 1,
    ngo_id: 2,
    food_type: 'veg',
    quantity: 50,
    urgency: 'high',
    city: 'Chennai',
    area: 'T Nagar',
    address: '44 Pondy Bazaar Road',
  },
  {
    request_id: 2,
    ngo_id: 2,
    food_type: 'non-veg',
    quantity: 20,
    urgency: 'medium',
    city: 'Chennai',
    area: 'Velachery',
    address: '44 Pondy Bazaar Road',
  },
  {
    request_id: 3,
    ngo_id: 2,
    food_type: 'veg',
    quantity: 25,
    urgency: 'low',
    city: 'Chennai',
    area: 'Adyar',
    address: '44 Pondy Bazaar Road',
  },
];

export const volunteers: VolunteerProfile[] = [
  {
    volunteer_id: 1,
    user_id: 3,
    vehicle_type: 'van',
    capacity: 120,
    driver_name: 'Ravi Kumar',
    contact_number: '9840012345',
  },
];

export const deliveries: Delivery[] = [];

export function getNextId(
  key: keyof typeof nextIds,
): number {
  const current = nextIds[key];
  nextIds[key] += 1;
  return current;
}
