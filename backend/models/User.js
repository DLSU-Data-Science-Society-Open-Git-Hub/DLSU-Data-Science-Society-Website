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
                'data and research officer', 
                'vice president',
                'president',
                'secretary'
            ],
            message: '{VALUE} is not a valid role'
        }
    }
}, {timestamps: true});



module.exports = mongoose.model("User", userSchema);