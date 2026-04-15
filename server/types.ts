export type UserRole = 'donor' | 'ngo' | 'volunteer';
export type FoodType = 'veg' | 'non-veg';
export type Urgency = 'low' | 'medium' | 'high';
export type DonationStatus = 'pending' | 'assigned' | 'delivered';
export type DeliveryStatus = 'assigned' | 'picked_up' | 'in_transit' | 'completed';

export interface User {
  user_id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  city: string;
  area: string;
  address: string;
  pincode: string;
  gps_lat?: number;
  gps_lng?: number;
}

export interface Donation {
  donation_id: number;
  donor_id: number;
  food_name: string;
  food_type: FoodType;
  quantity: number;
  expiry_time: string;
  pickup_address: string;
  city: string;
  area: string;
  special_notes?: string;
  status: DonationStatus;
}

export interface NGORequest {
  request_id: number;
  ngo_id: number;
  food_type: FoodType;
  quantity: number;
  urgency: Urgency;
  city: string;
  area: string;
  address: string;
}

export interface VolunteerProfile {
  volunteer_id: number;
  user_id: number;
  vehicle_type: 'bike' | 'van' | 'truck';
  capacity: number;
  driver_name: string;
  contact_number: string;
}

export interface Delivery {
  delivery_id: number;
  donation_id: number;
  request_id: number;
  volunteer_id: number;
  vehicle_assigned: string;
  status: DeliveryStatus;
  pickup_time?: string;
  delivery_time?: string;
}
