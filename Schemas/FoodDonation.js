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
        min: [20, "Quantity must be at least 20"]
    },
    unit: {
        type: String,
        enum: ["kg", "packets", "plates"],
        required: true
    },
    description: {
        type: String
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
