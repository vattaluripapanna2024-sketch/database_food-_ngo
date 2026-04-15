export type UserRole = 'donor' | 'ngo' | 'volunteer';
export type FoodType = 'veg' | 'non-veg';
export type Urgency = 'low' | 'medium' | 'high';

export type TaskStatus = 'assigned' | 'picked_up' | 'in_transit' | 'delivered';
export type DonationStatus = 'pending' | 'assigned' | 'delivered' | 'rejected';

export type LocationKey =
  | 'Chennai - Adyar'
  | 'Chennai - Velachery'
  | 'Chennai - T Nagar'
  | 'Chennai - Anna Nagar'
  | 'Chennai - Tambaram';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Location extends GeoPoint {
  key: LocationKey;
  city: string;
  area: string;
}

export interface DonorProfile {
  id: string;
  name: string;
  location: Location;
}

export interface NgoProfile {
  id: string;
  name: string;
  location: Location;
}

export interface VolunteerProfile {
  id: string;
  name: string;
  location: Location;
  vehicleType: 'bike' | 'car' | 'van';
  capacity: number;
}

export interface Donation {
  id: string;
  donorId: string;
  donorName: string;
  foodType: string;
  quantity: number;
  location: Location;
  expiryAt: string; // ISO
  createdAt: string; // ISO
  status: DonationStatus;
  assignedTaskId?: string;
}

export interface NgoRequest {
  id: string;
  ngoId: string;
  ngoName: string;
  requiredQuantity: number;
  location: Location;
  urgency: Urgency;
  createdAt: string; // ISO
  fulfilledQuantity: number;
  status: 'open' | 'fulfilled' | 'cancelled';
}

export interface DeliveryTask {
  id: string;
  donationId: string;
  requestId: string;
  ngoId: string;
  volunteerId: string;
  volunteerName: string;
  status: TaskStatus;
  createdAt: string; // ISO
  pickedUpAt?: string;
  deliveredAt?: string;
}

export interface MatchSuggestion {
  donation: Donation;
  request: NgoRequest;
  distanceKm?: number;
  priorityScore: number;
  reason: string;
}

export interface DbState {
  donors: DonorProfile[];
  ngos: NgoProfile[];
  volunteers: VolunteerProfile[];
  donations: Donation[];
  requests: NgoRequest[];
  tasks: DeliveryTask[];
}

