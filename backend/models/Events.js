const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    image: {
        type: String,      //Note that this should be a filepath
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

module.exports = mongoose.model("Event", eventSchema);