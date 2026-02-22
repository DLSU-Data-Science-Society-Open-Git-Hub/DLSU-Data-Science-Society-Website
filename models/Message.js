const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    messageNumber: {
        type: Date,
        default: Date.now
    },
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
    title: {
        type: String,
        required: true,
        trim: true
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

const Message = mongoose.models.Message || mongoose.model("Message", messageSchema);

module.exports = Message;
