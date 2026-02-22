// models/Events.js
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    image: {
        type: String,
        required: true
    },
    cloudinary_id: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        required: true
    },
    description: {
        type: String,
        required: true
    }
}, {timestamps: true});

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
module.exports = Event;