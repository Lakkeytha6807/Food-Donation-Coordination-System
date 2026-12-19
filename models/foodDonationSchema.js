const mongoose = require('mongoose');

let foodDonationSchema = mongoose.Schema({
    foodName: {
        type: String,
        required: [true, "Please enter food name"]
    },
    category: {
        type: String,
        required: [true, "Please select food category"]
    },
    quantity: {
        type: Number,
        required: [true, "Please enter quantity"],
        min: [1, "Quantity must be at least 1"]
    },
    deliveredQuantity: {
        type: Number,
        default: 0,
        min: 0
    },
    reservedQuantity: {
        type: Number,
        default: 0,
        min: 0
    },
    availableQuantity: {
        type: Number,
        min: 0
    },
    unit: {
        type: String,
        enum: ["kg", "packets", "plates"],
        required: true
    },
    expiryDate: {
        type: Date,
        required: [true, "Please enter expiry date"]
    },
    pickupLocation: {
        type: String,
        required: [true, "Please enter pickup location"]
    },
    status: {
        type: String,
        enum: ["Available", "Requested", "Approved", "Completed"],
        default: "Available"
    },
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

let FoodDonation = mongoose.model("FoodDonation", foodDonationSchema);

module.exports = FoodDonation;
