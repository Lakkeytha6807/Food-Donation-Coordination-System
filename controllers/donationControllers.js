const FoodDonation = require('../models/foodDonationSchema');
const FoodRequestModel = require('../models/foodRequestSchema');
const {
    reconcileDeliveredRequests,
    syncDonationState,
    syncDonationsList,
    formatDonationForResponse
} = require('../utils/donationQuantityHelper');

// Add food donation (donor only)
const addDonation = async (req, res) => {
    try {
        const donorFood = {
            foodName: req.body.foodName,
            category: req.body.category,
            quantity: Number(req.body.quantity),
            deliveredQuantity: 0,
            reservedQuantity: 0,
            availableQuantity: Number(req.body.quantity),
            unit: req.body.unit,
            expiryDate: req.body.expiryDate,
            pickupLocation: req.body.pickupLocation,
            donor: req.user.id
        };

        const foodDonation = await FoodDonation.create(donorFood);

        return res.status(201).send({
            message: "Food donation posted successfully",
            data: foodDonation
        });

    } catch (err) {
        console.log(err);
        return res.status(400).send({
            message: "Failed to add food donation. Please check the details."
        });
    }
};

// View my donations (donor only)
const getMyDonations = async (req, res) => {
    let donorId = req.params.id;

    // Check donor ownership
    if (donorId !== req.user.id) {
        return res.status(403).send({
            message: "You cannot view other donor donations"
        });
    }

    try {
        const userData = await FoodDonation.find({ donor: donorId }).sort({ createdAt: -1 });
        const syncedData = await syncDonationsList(userData);

        return res.status(200).send(syncedData);

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to load donations"
        });
    }
};

// Edit donation details (donor only)
const editDonation = async (req, res) => {
    let donationId = req.params.id;

    try {
        // Sync current quantities first
        const currentSynced = await syncDonationState(donationId);

        if (!currentSynced) {
            return res.status(404).send({
                message: "Donation details not found"
            });
        }

        const donationData = currentSynced.donation;

        // Check donor ownership
        if (donationData.donor.toString() !== req.user.id) {
            return res.status(403).send({
                message: "You cannot edit other donor donations"
            });
        }

        // Allow only selected fields to be updated
        const allowedFields = [
            "foodName",
            "category",
            "quantity",
            "unit",
            "expiryDate",
            "pickupLocation"
        ];

        const updatedData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updatedData[field] = req.body[field];
            }
        });

        if (updatedData.quantity !== undefined) {
            const newTotal = Number(updatedData.quantity);
            const committed =
                currentSynced.stats.deliveredQuantity + currentSynced.stats.reservedQuantity;

            if (!Number.isFinite(newTotal) || newTotal < 1) {
                return res.status(400).send({
                    message: "Quantity must be at least 1"
                });
            }

            if (newTotal < committed) {
                return res.status(400).send({
                    message: `Cannot reduce total quantity below ${committed} ${donationData.unit} already delivered or requested`
                });
            }

            updatedData.quantity = newTotal;
        }

        await FoodDonation.findByIdAndUpdate(
            donationId,
            updatedData,
            {
                new: true,
                runValidators: true
            }
        );

        // Keep snapshots in sync if the donor renamed/edited metadata before potential later deletion
        const snapshotUpdates = {};
        if (updatedData.foodName !== undefined) snapshotUpdates.foodName = updatedData.foodName;
        if (updatedData.category !== undefined) snapshotUpdates.foodCategory = updatedData.category;
        if (updatedData.unit !== undefined) snapshotUpdates.unit = updatedData.unit;
        if (updatedData.pickupLocation !== undefined) {
            snapshotUpdates.pickupLocation = updatedData.pickupLocation;
        }
        if (Object.keys(snapshotUpdates).length > 0) {
            await FoodRequestModel.updateMany(
                { donation: donationId },
                { $set: snapshotUpdates }
            );
        }

        const refreshed = await syncDonationState(donationId);

        return res.status(200).send({
            message: "DONATION DETAILS UPDATED",
            data: formatDonationForResponse(refreshed.donation, refreshed.stats)
        });

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to update donation"
        });
    }
};

// Delete donation (donor only)
const deleteDonation = async (req, res) => {
    let donationId = req.params.id;

    try {
        // Find the donation
        let donationData = await FoodDonation.findById(donationId);

        if (!donationData) {
            return res.status(404).send({
                message: "Donation details not found"
            });
        }

        // Check donor ownership
        if (donationData.donor.toString() !== req.user.id) {
            return res.status(403).send({
                message: "You cannot delete other donor donations"
            });
        }

        // Preserve food details in existing request documents before removing the donation
        await FoodRequestModel.updateMany(
            { donation: donationId },
            {
                $set: {
                    donor: donationData.donor,
                    foodName: donationData.foodName,
                    foodCategory: donationData.category,
                    unit: donationData.unit,
                    pickupLocation: donationData.pickupLocation
                }
            }
        );

        await FoodDonation.findByIdAndDelete(donationId);

        return res.status(200).send({
            message: "Donation details deleted successfully"
        });

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to delete donation"
        });
    }
};

// View available food donations (receiver only)
const getAvailableDonations = async (req, res) => {
    try {
        await reconcileDeliveredRequests();

        const candidates = await FoodDonation.find({
            status: "Available",
            expiryDate: { $gt: new Date() }
        })
        .sort({ createdAt: -1 })
        .populate(
            "donor",
            "name organizationName address phone"
        );

        const synced = await syncDonationsList(candidates);
        const stillAvailable = synced.filter((item) => item.status === "Available");

        return res.status(200).send(stillAvailable);

    } catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Failed to load donations"
        });
    }
};

module.exports = {
    addDonation,
    getMyDonations,
    editDonation,
    deleteDonation,
    getAvailableDonations
};
