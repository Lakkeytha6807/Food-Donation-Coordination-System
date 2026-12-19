const FoodDonation = require('../models/foodDonationSchema');
const FoodRequestModel = require('../models/foodRequestSchema');
const {
    reconcileDeliveredRequests,
    syncDonationState
} = require('../utils/donationQuantityHelper');

// View requests received for my donations (donor only)
const getRequestsForDonor = async (req, res) => {
    const donorId = req.params.donorId;

    if (donorId !== req.user.id) {
        return res.status(403).send({
            message: "You cannot view other donor requests"
        });
    }

    try {
        const data = await FoodDonation.find({ donor: donorId });
        const donationIds = data.map((item) => item._id);

        const donorFilter = {
            $or: [
                { donation: { $in: donationIds } },
                { donor: donorId }
            ]
        };

        const affectedDonationIds = await reconcileDeliveredRequests(donorFilter);
        for (const id of affectedDonationIds) {
            await syncDonationState(id);
        }

        const requests = await FoodRequestModel.find(donorFilter)
        .sort({ createdAt: -1 })
        .populate("donation")
        .populate("receiver", "name email phone role organizationName address");

        return res.status(200).send(requests);

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to load requests"
        });
    }
};

// Approve or reject food requests (donor only)
const updateRequestStatus = async (req, res) => {
    const requestId = req.params.id;
    const status = req.body.status;

    try {
        if (status !== "Approved" && status !== "Rejected") {
            return res.status(400).send({
                message: "Status must be Approved or Rejected"
            });
        }

        const requestData = await FoodRequestModel.findById(requestId)
            .populate("donation");

        if (!requestData) {
            return res.status(404).send({
                message: "Request not found"
            });
        }

        const ownerId = requestData.donation?.donor
            ? requestData.donation.donor.toString()
            : requestData.donor?.toString();

        if (!ownerId || ownerId !== req.user.id) {
            return res.status(403).send({
                message: "You cannot update this request"
            });
        }

        // Atomic transition only from Pending to prevent duplicate processing
        const updatedData = await FoodRequestModel.findOneAndUpdate(
            { _id: requestId, status: "Pending" },
            { $set: { status } },
            { new: true, runValidators: true }
        );

        if (!updatedData) {
            return res.status(400).send({
                message: "This request has already been processed"
            });
        }

        // Re-sync donation quantities when original donation still exists
        if (requestData.donation?._id) {
            await syncDonationState(requestData.donation._id);
        }

        return res.status(200).send({
            message: "Request status updated successfully",
            data: updatedData
        });

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to update request"
        });
    }
};

// Request food (receiver only)
const createRequest = async (req, res) => {
    const { donation } = req.body;
    const requestedQuantity = Number(req.body.requestedQuantity);

    let reservedDonation = null;

    try {
        if (!donation || !Number.isInteger(requestedQuantity) || requestedQuantity <= 0) {
            return res.status(400).send({
                message: "Valid donation and requested quantity are required"
            });
        }

        // Ensure donation quantities are synced (handles legacy records cleanly)
        const synced = await syncDonationState(donation);

        if (!synced) {
            return res.status(404).send({
                message: "Donation not found"
            });
        }

        const donationData = synced.donation;

        if (donationData.expiryDate <= new Date()) {
            return res.status(400).send({
                message: "This food donation has expired"
            });
        }

        if (donationData.status !== "Available") {
            return res.status(400).send({
                message: "Food is not available"
            });
        }

        if (requestedQuantity > synced.stats.availableQuantity) {
            return res.status(400).send({
                message: "Not enough food quantity available"
            });
        }

        // Atomic conditional reservation to prevent concurrent oversubscription
        reservedDonation = await FoodDonation.findOneAndUpdate(
            {
                _id: donation,
                status: "Available",
                expiryDate: { $gt: new Date() },
                availableQuantity: { $gte: requestedQuantity }
            },
            {
                $inc: {
                    reservedQuantity: requestedQuantity,
                    availableQuantity: -requestedQuantity
                }
            },
            { new: true }
        );

        if (!reservedDonation) {
            return res.status(400).send({
                message: "Not enough food quantity available"
            });
        }

        const data = await FoodRequestModel.create({
            donation,
            donor: donationData.donor,
            foodName: donationData.foodName,
            foodCategory: donationData.category,
            unit: donationData.unit,
            pickupLocation: donationData.pickupLocation,
            requestedQuantity,
            receiver: req.user.id
        });

        return res.status(201).send({
            message: "Food requested successfully",
            data
        });

    } catch (err) {
        // Roll back atomic reservation if request creation failed
        if (reservedDonation) {
            await FoodDonation.updateOne(
                { _id: donation },
                {
                    $inc: {
                        reservedQuantity: -requestedQuantity,
                        availableQuantity: requestedQuantity
                    }
                }
            ).catch(() => {});
        }
        console.log(err);
        return res.status(500).send({
            message: "Failed to create food request"
        });
    }
};

// View my requests (receiver only)
const getMyRequests = async (req, res) => {
    const receiverId = req.params.receiverId;

    if (receiverId !== req.user.id) {
        return res.status(403).send({
            message: "You cannot view other receiver requests"
        });
    }

    try {
        const affectedDonationIds = await reconcileDeliveredRequests({
            receiver: receiverId
        });
        for (const id of affectedDonationIds) {
            await syncDonationState(id);
        }

        const data = await FoodRequestModel.find({
            receiver: receiverId
        })
        .sort({ createdAt: -1 })
        .populate({
            path: "donation",
            populate: {
                path: "donor",
                select: "name organizationName phone address"
            }
        })
        .populate("receiver", "name email organizationName");

        return res.status(200).send(data);

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to load requests"
        });
    }
};

// Track my food requests (receiver only)
const trackMyRequests = async (req, res) => {
    const receiverId = req.params.receiverId;

    if (receiverId !== req.user.id) {
        return res.status(403).send({
            message: "You cannot view other receiver requests"
        });
    }

    try {
        const affectedDonationIds = await reconcileDeliveredRequests({
            receiver: receiverId
        });
        for (const id of affectedDonationIds) {
            await syncDonationState(id);
        }

        const data = await FoodRequestModel.find({
            receiver: receiverId
        })
        .sort({ createdAt: -1 })
        .populate({
            path: "donation",
            populate: {
                path: "donor",
                select: "name organizationName phone address"
            }
        })
        .populate("receiver", "name organizationName");

        return res.status(200).send(data);

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to load tracking details"
        });
    }
};

// Update food pickup and delivery tracking status (donor only)
const updateTrackingStatus = async (req, res) => {
    const requestId = req.params.id;
    const trackingStatus = req.body.trackingStatus;

    const allowedStatuses = [
        "Not Started",
        "Ready for Pickup",
        "Picked Up",
        "Delivered"
    ];

    try {
        if (!allowedStatuses.includes(trackingStatus)) {
            return res.status(400).send({
                message: "Invalid tracking status"
            });
        }

        const requestData = await FoodRequestModel.findById(requestId)
            .populate("donation");

        if (!requestData) {
            return res.status(404).send({
                message: "Request not found"
            });
        }

        const ownerId = requestData.donation?.donor
            ? requestData.donation.donor.toString()
            : requestData.donor?.toString();

        if (!ownerId || ownerId !== req.user.id) {
            return res.status(403).send({
                message: "You cannot update this request"
            });
        }

        if (requestData.status === "Completed" || requestData.trackingStatus === "Delivered") {
            return res.status(400).send({
                message: "This request has already been delivered and completed"
            });
        }

        if (requestData.status !== "Approved") {
            return res.status(400).send({
                message: "Only approved requests can be tracked"
            });
        }

        // Atomic transition: when Delivered, move request status to Completed as well
        const updatePayload =
            trackingStatus === "Delivered"
                ? { trackingStatus: "Delivered", status: "Completed" }
                : { trackingStatus };

        const updatedData = await FoodRequestModel.findOneAndUpdate(
            {
                _id: requestId,
                status: "Approved",
                trackingStatus: { $ne: "Delivered" }
            },
            { $set: updatePayload },
            { new: true, runValidators: true }
        );

        if (!updatedData) {
            return res.status(400).send({
                message: "This request has already been delivered and completed"
            });
        }

        if (trackingStatus === "Delivered" && requestData.donation?._id) {
            await syncDonationState(requestData.donation._id);
        }

        return res.status(200).send({
            message: "Tracking status updated successfully",
            data: updatedData
        });

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to update tracking status"
        });
    }
};

module.exports = {
    getRequestsForDonor,
    updateRequestStatus,
    createRequest,
    getMyRequests,
    trackMyRequests,
    updateTrackingStatus
};
