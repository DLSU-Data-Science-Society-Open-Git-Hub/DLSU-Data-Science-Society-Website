const mongoose = require("mongoose");

const pubsSchema = new mongoose.Schema({
    image: {
        type: String,       //Note that this should be a filepath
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

module.exports = mongoose.model("Pubs", pubsSchema);