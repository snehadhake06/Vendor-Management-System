const mongoose = require("mongoose");

const VendorSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    brandName: String,
    city: String,
    year: Number,
    type: String,
    vendorContact: String,
    vendorEmail: String,
    images: [String],
    feedbacks: [
        {
            rating: Number,
            comment: String
        }
    ],

    // ⭐ average rating
    avgRating: { type: Number, default: 0 },
    orders: { type: Number, default: 0 }
});

module.exports = mongoose.model("Vendor", VendorSchema);