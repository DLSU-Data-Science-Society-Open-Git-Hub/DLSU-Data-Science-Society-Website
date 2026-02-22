const mongoose = require('mongoose');

const datasetRequestSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    message: {
        type: String,
        required: [true, 'Message is required'],
        trim: true
    },
    // File information (but not the file itself)
    fileOriginalName: {
        type: String,
        required: false
    },
    fileSize: {
        type: Number,
        required: false
    },
    fileType: {
        type: String,
        required: false
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

datasetRequestSchema.index({ email: 1, submittedAt: -1 });

const Request = mongoose.models.Request || mongoose.model("Request", datasetRequestSchema);

module.exports = Request;