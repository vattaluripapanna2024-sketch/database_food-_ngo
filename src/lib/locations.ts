import { Location, LocationKey } from '../types';

export const LOCATIONS: Record<LocationKey, Location> = {
  'Chennai - Adyar': { key: 'Chennai - Adyar', city: 'Chennai', area: 'Adyar', lat: 13.0012, lng: 80.2565 },
  'Chennai - Velachery': { key: 'Chennai - Velachery', city: 'Chennai', area: 'Velachery', lat: 12.9805, lng: 80.2180 },
  'Chennai - T Nagar': { key: 'Chennai - T Nagar', city: 'Chennai', area: 'T Nagar', lat: 13.0418, lng: 80.2341 },
  'Chennai - Anna Nagar': { key: 'Chennai - Anna Nagar', city: 'Chennai', area: 'Anna Nagar', lat: 13.0878, lng: 80.2113 },
  'Chennai - Tambaram': { key: 'Chennai - Tambaram', city: 'Chennai', area: 'Tambaram', lat: 12.9249, lng: 80.1000 },
};

export const LOCATION_OPTIONS = Object.values(LOCATIONS);

