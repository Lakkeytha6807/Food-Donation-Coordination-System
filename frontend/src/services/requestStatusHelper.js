// Helper functions to match receiver food requests against available donations

export function getDonationIdFromRequest(req) {
  if (!req || !req.donation) return '';
  if (typeof req.donation === 'object') {
    return String(req.donation._id || '');
  }
  return String(req.donation);
}

function getRequestPriority(req) {
  if (!req) return 0;
  // Active in-flight requests take precedence over historical completed/rejected ones
  if (req.status === 'Approved' && req.trackingStatus !== 'Delivered') return 4;
  if (req.status === 'Pending') return 3;
  if (req.trackingStatus === 'Delivered' || req.status === 'Completed') return 2;
  if (req.status === 'Rejected') return 1;
  return 0;
}

export function findReceiverRequestForDonation(donationId, requests = []) {
  if (!donationId || !Array.isArray(requests) || requests.length === 0) {
    return null;
  }

  const targetId = String(donationId);
  const matching = requests.filter(
    (req) => getDonationIdFromRequest(req) === targetId
  );

  if (matching.length === 0) return null;

  return matching.reduce((best, current) => {
    const bestPriority = getRequestPriority(best);
    const currentPriority = getRequestPriority(current);
    if (currentPriority > bestPriority) return current;
    if (currentPriority === bestPriority) {
      const bestTime = new Date(best.createdAt || 0).getTime();
      const currentTime = new Date(current.createdAt || 0).getTime();
      return currentTime >= bestTime ? current : best;
    }
    return best;
  });
}

export function getAvailableQuantity(donation) {
  if (!donation) return 0;
  const qty =
    donation.availableQuantity !== undefined
      ? Number(donation.availableQuantity)
      : Number(donation.quantity);
  return Number.isFinite(qty) ? Math.max(0, qty) : 0;
}

export function getReceiverDonationActionState(donation, requests = []) {
  const availableQty = getAvailableQuantity(donation);
  const isAvailable =
    donation?.status === 'Available' &&
    availableQty > 0 &&
    (!donation?.expiryDate || new Date(donation.expiryDate).getTime() > Date.now());

  const existingRequest = findReceiverRequestForDonation(donation?._id, requests);

  if (!existingRequest) {
    if (!isAvailable) {
      return {
        canRequest: false,
        label: 'Fully Reserved',
        badgeStatus: 'Requested',
        showTrackLink: false,
        existingRequest: null
      };
    }

    return {
      canRequest: true,
      label: 'Request Food',
      badgeStatus: null,
      showTrackLink: false,
      existingRequest: null
    };
  }

  // Active requests on this donation stay visible with their live status
  if (
    existingRequest.status === 'Approved' &&
    existingRequest.trackingStatus !== 'Delivered'
  ) {
    return {
      canRequest: false,
      label: 'Request Approved',
      badgeStatus: 'Approved',
      showTrackLink: true,
      existingRequest
    };
  }

  if (existingRequest.status === 'Pending') {
    return {
      canRequest: false,
      label: 'Request Submitted',
      badgeStatus: 'Pending',
      showTrackLink: false,
      existingRequest
    };
  }

  // Completed partial deliveries or prior rejections must NOT block requesting genuinely available remaining quantity
  if (isAvailable) {
    return {
      canRequest: true,
      label: 'Request Food',
      badgeStatus: existingRequest.status === 'Rejected' ? 'Rejected' : null,
      showTrackLink: false,
      wasRejected: existingRequest.status === 'Rejected',
      hasPreviousDelivery:
        existingRequest.trackingStatus === 'Delivered' ||
        existingRequest.status === 'Completed',
      existingRequest
    };
  }

  if (
    existingRequest.trackingStatus === 'Delivered' ||
    existingRequest.status === 'Completed'
  ) {
    return {
      canRequest: false,
      label: 'Already Received',
      badgeStatus: 'Completed',
      showTrackLink: false,
      existingRequest
    };
  }

  if (existingRequest.status === 'Rejected') {
    return {
      canRequest: false,
      label: 'Unavailable',
      badgeStatus: 'Rejected',
      showTrackLink: false,
      wasRejected: true,
      existingRequest
    };
  }

  return {
    canRequest: false,
    label: 'Unavailable',
    badgeStatus: null,
    showTrackLink: false,
    existingRequest
  };
}

export function getRequestFoodName(req) {
  const liveName = req?.donation?.foodName;
  if (typeof liveName === 'string' && liveName.trim()) {
    return liveName.trim();
  }
  const snapshotName = req?.foodName;
  if (typeof snapshotName === 'string' && snapshotName.trim()) {
    return snapshotName.trim();
  }
  return 'Food Name Not Available';
}

export function getRequestFoodCategory(req, fallback = 'Request') {
  return req?.donation?.category || req?.foodCategory || fallback;
}

export function getRequestUnit(req) {
  return req?.donation?.unit || req?.unit || 'units';
}

export function getRequestPickupLocation(req) {
  return req?.donation?.pickupLocation || req?.pickupLocation || '';
}

export function getDeliverySuccessTitle(req) {
  return `${getRequestFoodName(req)} Delivered Successfully!`;
}

export function getSeenDeliveredKey(userId) {
  return userId ? `hb_seen_delivered_${userId}` : '';
}

export function getSeenDeliveredIds(userId, storage = globalThis?.localStorage) {
  const key = getSeenDeliveredKey(userId);
  if (!key || !storage) return new Set();
  try {
    const raw = storage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
}

export function markDeliveredRequestSeen(userId, requestId, storage = globalThis?.localStorage) {
  const key = getSeenDeliveredKey(userId);
  if (!key || !requestId || !storage) return;
  try {
    const existing = getSeenDeliveredIds(userId, storage);
    existing.add(String(requestId));
    storage.setItem(key, JSON.stringify(Array.from(existing)));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function findUnseenDeliveredRequests(requests = [], userId, storage = globalThis?.localStorage) {
  if (!userId || !Array.isArray(requests) || requests.length === 0) return [];
  const seen = getSeenDeliveredIds(userId, storage);
  return requests.filter(
    (req) =>
      req &&
      req._id &&
      req.trackingStatus === 'Delivered' &&
      !seen.has(String(req._id))
  );
}
