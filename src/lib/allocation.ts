import { Donation, MatchSuggestion, NgoRequest, Urgency } from '../types';
import { haversineKm } from './geo';

const URGENCY_WEIGHT: Record<Urgency, number> = {
  high: 1.0,
  medium: 0.7,
  low: 0.45,
};

function hoursUntil(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, ms / (1000 * 60 * 60));
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function quantityFitScore(donationQty: number, remainingNeed: number) {
  if (remainingNeed <= 0) return 0;
  if (donationQty <= 0) return 0;
  if (donationQty < remainingNeed) {
    // partial help still useful
    return clamp(donationQty / remainingNeed, 0, 1) * 0.8;
  }
  // donation covers full need (good), but too much excess slightly penalized
  const excess = donationQty - remainingNeed;
  return clamp(1 - excess / Math.max(remainingNeed * 3, 1), 0.5, 1);
}

function expiryScore(expiryAt: string) {
  const h = hoursUntil(expiryAt);
  // 0h -> 1.0 (highest priority), 24h+ -> ~0
  return clamp((24 - h) / 24, 0, 1);
}

function distanceScoreKm(km: number) {
  // 0km -> 1, 15km -> ~0.25, 30km -> ~0.1
  return 1 / (1 + km / 5);
}

export function suggestMatches(donations: Donation[], requests: NgoRequest[]): MatchSuggestion[] {
  const openRequests = requests.filter((r) => r.status === 'open' && r.fulfilledQuantity < r.requiredQuantity);
  const pendingDonations = donations.filter((d) => d.status === 'pending');

  const suggestions: MatchSuggestion[] = [];

  for (const donation of pendingDonations) {
    let best: MatchSuggestion | undefined;
    for (const request of openRequests) {
      if (donation.location.city.toLowerCase() !== request.location.city.toLowerCase()) continue;

      const remainingNeed = request.requiredQuantity - request.fulfilledQuantity;
      const km = haversineKm(donation.location, request.location);

      const fit = quantityFitScore(donation.quantity, remainingNeed);
      const urgency = URGENCY_WEIGHT[request.urgency];
      const exp = expiryScore(donation.expiryAt);
      const dist = distanceScoreKm(km);

      // Weighted priority. Tuned for: urgency + expiry first, distance next, fit last.
      const priorityScore =
        urgency * 55 +
        exp * 25 +
        dist * 15 +
        fit * 5;

      const reason = `urgency ${request.urgency}, ~${km.toFixed(1)}km, expiry in ${hoursUntil(donation.expiryAt).toFixed(
        1,
      )}h, fits ${Math.min(donation.quantity, remainingNeed)}/${remainingNeed}`;

      const s: MatchSuggestion = {
        donation,
        request,
        distanceKm: Number(km.toFixed(2)),
        priorityScore: Number(priorityScore.toFixed(2)),
        reason,
      };

      if (!best || s.priorityScore > best.priorityScore) best = s;
    }
    if (best) suggestions.push(best);
  }

  return suggestions.sort((a, b) => b.priorityScore - a.priorityScore);
}

