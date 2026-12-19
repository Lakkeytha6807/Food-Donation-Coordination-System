const FoodDonation = require('../models/foodDonationSchema');
const FoodRequestModel = require('../models/foodRequestSchema');

// Upgrade any legacy requests marked Delivered while status remained Approved
async function reconcileDeliveredRequests(filter = {}) {
    const query = {
        ...filter,
        status: "Approved",
        trackingStatus: "Delivered"
    };
    const affected = await FoodRequestModel.find(query).select("donation");
    if (affected.length === 0) return [];

    await FoodRequestModel.updateMany(query, { $set: { status: "Completed" } });
    return [...new Set(affected.filter((r) => r.donation).map((r) => r.donation.toString()))];
}

// Compute live delivered, reserved, remaining, and available quantities from request records
function calculateDonationQuantities(donationDoc, requestsForDonation = []) {
    const originalQuantity = Number(donationDoc.quantity) || 0;
    let deliveredQuantity = 0;
    let reservedQuantity = 0;

    for (const req of requestsForDonation) {
        const qty = Number(req.requestedQuantity) || 0;
        if (req.status === "Completed" || req.trackingStatus === "Delivered") {
            deliveredQuantity += qty;
        } else if (req.status === "Pending" || req.status === "Approved") {
            reservedQuantity += qty;
        }
    }

    const remainingQuantity = Math.max(0, originalQuantity - deliveredQuantity);
    const availableQuantity = Math.max(0, originalQuantity - deliveredQuantity - reservedQuantity);
    const nextStatus = remainingQuantity === 0 ? "Completed" : "Available";

    return {
        originalQuantity,
        deliveredQuantity,
        reservedQuantity,
        remainingQuantity,
        availableQuantity,
        nextStatus
    };
}

// Sync a single donation's quantities and status atomically from its request records
async function syncDonationState(donationId) {
    await reconcileDeliveredRequests({ donation: donationId });

    const donationDoc = await FoodDonation.findById(donationId);
    if (!donationDoc) return null;

    const requests = await FoodRequestModel.find({ donation: donationId });
    const stats = calculateDonationQuantities(donationDoc, requests);

    const updatedDonation = await FoodDonation.findByIdAndUpdate(
        donationId,
        {
            $set: {
                deliveredQuantity: stats.deliveredQuantity,
                reservedQuantity: stats.reservedQuantity,
                availableQuantity: stats.availableQuantity,
                status: stats.nextStatus
            }
        },
        { new: true }
    );

    return {
        donation: updatedDonation || donationDoc,
        stats
    };
}

// Sync a list of donation documents in one batched query
async function syncDonationsList(donationDocs = []) {
    if (!Array.isArray(donationDocs) || donationDocs.length === 0) {
        return [];
    }

    const donationIds = donationDocs.map((d) => d._id);
    await reconcileDeliveredRequests({ donation: { $in: donationIds } });

    const allRequests = await FoodRequestModel.find({
        donation: { $in: donationIds }
    });

    const requestsByDonation = new Map();
    for (const req of allRequests) {
        const key = req.donation.toString();
        if (!requestsByDonation.has(key)) {
            requestsByDonation.set(key, []);
        }
        requestsByDonation.get(key).push(req);
    }

    const results = [];
    for (const doc of donationDocs) {
        const docRequests = requestsByDonation.get(doc._id.toString()) || [];
        const stats = calculateDonationQuantities(doc, docRequests);

        const needsUpdate =
            doc.deliveredQuantity !== stats.deliveredQuantity ||
            doc.reservedQuantity !== stats.reservedQuantity ||
            doc.availableQuantity !== stats.availableQuantity ||
            doc.status !== stats.nextStatus;

        let latestDoc = doc;
        if (needsUpdate) {
            await FoodDonation.updateOne(
                { _id: doc._id },
                {
                    $set: {
                        deliveredQuantity: stats.deliveredQuantity,
                        reservedQuantity: stats.reservedQuantity,
                        availableQuantity: stats.availableQuantity,
                        status: stats.nextStatus
                    }
                }
            );
            // Keep populated fields on doc while reflecting updated values
            doc.deliveredQuantity = stats.deliveredQuantity;
            doc.reservedQuantity = stats.reservedQuantity;
            doc.availableQuantity = stats.availableQuantity;
            doc.status = stats.nextStatus;
            latestDoc = doc;
        }

        results.push(formatDonationForResponse(latestDoc, stats));
    }

    return results;
}

function formatDonationForResponse(donationDoc, stats) {
    const plain =
        typeof donationDoc.toObject === 'function'
            ? donationDoc.toObject()
            : { ...donationDoc };

    return {
        ...plain,
        quantity: stats.availableQuantity,
        originalQuantity: stats.originalQuantity,
        deliveredQuantity: stats.deliveredQuantity,
        reservedQuantity: stats.reservedQuantity,
        remainingQuantity: stats.remainingQuantity,
        availableQuantity: stats.availableQuantity,
        status: stats.nextStatus
    };
}

module.exports = {
    reconcileDeliveredRequests,
    calculateDonationQuantities,
    syncDonationState,
    syncDonationsList,
    formatDonationForResponse
};
