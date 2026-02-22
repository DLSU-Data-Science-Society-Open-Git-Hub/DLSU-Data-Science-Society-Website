const mongoose = require("mongoose");

const pubsSchema = new mongoose.Schema({
    image: {
        type: String,       // Cloudinary URL
        required: true
    },
    cloudinary_id: {
        type: String,       // Cloudinary public ID for deletion
        required: true
    },
    postedBy: {
        type: String,
        required: true,
        trim: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    postedAt: {
        type: Date,
        default: Date.now
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    link: {
        type: String,
        required: true,
        trim: true
    },
}, {timestamps: true});

const Pubs = mongoose.models.Pubs || mongoose.model("Pubs", pubsSchema);

module.exports = Pubs;