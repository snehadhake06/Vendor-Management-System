const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
    vendorId: String,
    clientEmail: String,
    details: String,
    quantity: Number,
    address: String,
    deadline: String,
    contactEmail: String,
    status: {
        type: String,
        default: "pending"
    },
    feedbackGiven: {
        type: Boolean,
        default: false
    },
    rating: Number,
    comment: String
});

module.exports = mongoose.model("Order", OrderSchema);