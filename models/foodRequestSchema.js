const mongoose=require('mongoose')

let foodRequestSchema=mongoose.Schema({
     donation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "FoodDonation",
        required: true
    },
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    foodName: {
        type: String,
        trim: true
    },
    foodCategory: {
        type: String,
        trim: true
    },
    unit: {
        type: String,
        trim: true
    },
    pickupLocation: {
        type: String,
        trim: true
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    requestedQuantity: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected", "Completed"],
        default: "Pending"
    },
    trackingStatus: {
    type: String,
    enum: [
        "Not Started",
        "Ready for Pickup",
        "Picked Up",
        "Delivered"
    ],
    default: "Not Started"
}

},{timestamps:true})

let foodRequestModel=mongoose.model("FoodRequestModel",foodRequestSchema)

module.exports=foodRequestModel
