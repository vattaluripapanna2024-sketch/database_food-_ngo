import { donations, ngoRequests, users } from './data';
import { Donation, NGORequest, Urgency } from './types';

const areaDistanceMap: Record<string, Record<string, number>> = {
  adyar: { adyar: 0, velachery: 4, 't nagar': 6, tnagar: 6 },
  velachery: { velachery: 0, adyar: 4, 't nagar': 5, tnagar: 5 },
  't nagar': { 't nagar': 0, tnagar: 0, adyar: 6, velachery: 5 },
  tnagar: { 't nagar': 0, tnagar: 0, adyar: 6, velachery: 5 },
};

const urgencyScore: Record<Urgency, number> = {
  high: 100,
  medium: 60,
  low: 30,
};

function normalizeArea(area: string): string {
  return area.trim().toLowerCase();
}

function getAreaDistance(fromArea: string, toArea: string): number {
  const from = normalizeArea(fromArea);
  const to = normalizeArea(toArea);
  if (from === to) return 0;
  return areaDistanceMap[from]?.[to] ?? 15;
}

function getHoursUntilExpiry(expiryTime: string): number {
  const ms = new Date(expiryTime).getTime() - Date.now();
  return Math.max(0, ms / (60 * 60 * 1000));
}

export function getNearbyDonationsForNgo(ngoId: number, areaFilter?: string) {
  const ngo = users.find((u) => u.user_id === ngoId && u.role === 'ngo');
  if (!ngo) return [];

  return donations
    .filter((d) => d.status === 'pending' && d.city.toLowerCase() === ngo.city.toLowerCase())
    .filter((d) => !areaFilter || normalizeArea(d.area) === normalizeArea(areaFilter))
    .map((d) => ({
      ...d,
      distance_score: getAreaDistance(d.area, ngo.area),
      expires_in_hours: Number(getHoursUntilExpiry(d.expiry_time).toFixed(2)),
    }))
    .sort((a, b) => a.distance_score - b.distance_score || a.expires_in_hours - b.expires_in_hours);
}

function scoreMatch(donation: Donation, request: NGORequest): number {
  const qtyGap = Math.abs(donation.quantity - request.quantity);
  const distance = getAreaDistance(donation.area, request.area);
  const hoursToExpiry = getHoursUntilExpiry(donation.expiry_time);
  const expiryScore = Math.max(0, 24 - hoursToExpiry);

  return (
    urgencyScore[request.urgency] * 3 -
    distance * 4 -
    qtyGap * 0.8 +
    expiryScore * 2
  );
}

export function getMatchingSuggestions(city?: string, area?: string) {
  const pendingDonations = donations.filter(
    (d) =>
      d.status === 'pending' &&
      (!city || d.city.toLowerCase() === city.toLowerCase()) &&
      (!area || normalizeArea(d.area) === normalizeArea(area)),
  );

  const requestPool = ngoRequests.filter(
    (r) =>
      (!city || r.city.toLowerCase() === city.toLowerCase()) &&
      (!area || normalizeArea(r.area) === normalizeArea(area)),
  );

  const takenRequests = new Set<number>();
  const suggestions: Array<{
    donation_id: number;
    request_id: number;
    ngo_id: number;
    score: number;
    reason: string;
  }> = [];

  for (const donation of pendingDonations.sort((a, b) => {
    return new Date(a.expiry_time).getTime() - new Date(b.expiry_time).getTime();
  })) {
    const possible = requestPool
      .filter((req) => !takenRequests.has(req.request_id))
      .filter((req) => req.city.toLowerCase() === donation.city.toLowerCase())
      .filter((req) => req.food_type === donation.food_type)
      .filter((req) => req.quantity <= donation.quantity)
      .map((req) => ({ req, score: scoreMatch(donation, req) }))
      .sort((a, b) => b.score - a.score);

    const best = possible[0];
    if (!best) continue;

    takenRequests.add(best.req.request_id);
    suggestions.push({
      donation_id: donation.donation_id,
      request_id: best.req.request_id,
      ngo_id: best.req.ngo_id,
      score: Number(best.score.toFixed(2)),
      reason: `${best.req.urgency.toUpperCase()} urgency, ${donation.area} -> ${best.req.area}, qty fit ${donation.quantity}/${best.req.quantity}`,
    });
  }

  return suggestions.sort((a, b) => b.score - a.score);
}
