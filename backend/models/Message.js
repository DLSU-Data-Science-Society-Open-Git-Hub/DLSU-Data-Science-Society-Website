const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    isDSSOfficerOrMember: {
        type: Boolean,
        required: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Message", contactSchema);
