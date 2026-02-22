const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    role: {
        type: String,
        required: [true, "Role is required"],
        lowercase: true,
        trim: true,
        enum: {
            values: [
                'data and research head',
                'events and activities head',
                'external relations head',
                'human resources head',
                'marketing head',
                'data and research officer',
                'events and activities officer',
                'external relations officer',
                'human resources officer',
                'marketing officer',
                'vice president',
                'president',
                'secretary'
            ],
            message: '{VALUE} is not a valid role'
        }      
    },
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String,
        required: false
    },
    cloudinary_id: {
        type: String,       // Cloudinary public ID for deletion
        required: false
    },
}, {timestamps: true});

const User = mongoose.models.User || mongoose.model("User", userSchema);

module.exports = User;