/* IMPORT LIBRARIES */
const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const serverless = require("serverless-http");
const { OAuth2Client } = require('google-auth-library');

// REMOVE THESE - You don't need React in your backend
// const react = require('react');
// const {renderToString} = require('react-dom/server');

const app = express();
dotenv.config({path: path.resolve(__dirname, '../.env')});
const client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:3000/oauth-callback'
);

/* IMPORT MODELS */
const Event = require("../models/Events");
const Message = require("../models/Message");
const Pubs = require("../models/Pubs");
const DatasetRequest = require("../models/Request");
const User = require("../models/User");

/* MIDDLEWARE */

// REMOVE THIS - You don't need Babel in your backend API
// require('@babel/register')({
//   presets: ['@babel/preset-react']
// });

app.use(express.json());
    app.use(cors({
    origin: 'http://localhost:3000', // Your Next.js frontend
    credentials: true
}));
app.use(cookieParser());

// REMOVE these static file serves if not needed for API
// app.use('/public', express.static(path.join(__dirname, '../frontend/public')));
// app.use('/styles', express.static(path.join(__dirname, '../frontend/src/styles')));

// Remove the deprecated MongoDB options
async function connectDB(){
    try{
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "dss_website"
            // Remove deprecated options:
            // useNewUrlParser: true,
            // useUnifiedTopology: true
        });
        console.log("MongoDB connected");
    }
    catch (err){
        console.error("Database connection error:", err);
    }
}

connectDB();

/* USER AUTHENTICATION AND AUTHORIZATION */
app.post('/google-login', async (req, res) => {
    try {
        const { code } = req.body; // code sent from frontend callback
        console.log("Received Google auth code");

        // Exchange code for tokens
        const { tokens } = await client.getToken(code);

        // Verify ID token
        const ticket = await client.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { email, email_verified, name } = payload;
        console.log("Google user:", email, "verified:", email_verified);

        if (!email_verified) {
            return res.status(400).json({ message: 'Email not verified' });
        }

        // Check if email is whitelisted
        const user = await User.findOne({ email });
        if (!user) {
            console.log(`Login blocked for non-whitelisted email: ${email}`);
            return res.status(403).json({ message: 'User not authorized' });
        }

        // Create your app JWT
        const appToken = jwt.sign(
            { id: user._id, email: user.email, name, role: "officer" },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Send JWT back to frontend
        res.status(200).json({
            message: 'Login successful',
            email: user.email,
            token: appToken
        });

    } catch (error) {
        console.error("Google login error:", error);
        res.status(500).json({
        message: 'Google login unsuccessful'
        });
    }
});

/* ================= APIs ================== */

/* USERS APIs */

// Get users from the database
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find().select();
        res.json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Error fetching users" });
    }
});

// Get single user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json(user);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Error fetching user" });
    }
});

// Add users to the database
app.post('/api/users', async (req, res) => {
    try {
        const { email, role } = req.body;

        // Validation
        if (!email || !role) {
            return res.status(400).json({ message: 'Email and role are required' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Validate role
        const validRoles = [
            'data and research head',
            'data and research officer', 
            'vice president',
            'president',
            'secretary'
        ];
        
        const normalizedRole = role.toLowerCase();
        if (!validRoles.includes(normalizedRole)) {
            return res.status(400).json({ message: 'Invalid role specified' });
        }

        // Create new user
        const newUser = new User({
            email: email.toLowerCase(),
            role: normalizedRole
        });

        await newUser.save();

        // Return user without sensitive data (if any)
        const userResponse = {
            _id: newUser._id,
            email: newUser.email,
            role: newUser.role,
            createdAt: newUser.createdAt,
            updatedAt: newUser.updatedAt
        };

        res.status(201).json(userResponse);
    } catch (error) {
        console.error("Error adding user:", error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }
        
        res.status(500).json({ message: "Error adding user" });
    }
});

// Delete users from the database
app.delete('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const userToDelete = await User.findById(userId);
        if (!userToDelete) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        await User.findByIdAndDelete(userId);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Error deleting user" });
    }
});

// Add this to your index.js for updating users
app.put('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const updates = req.body;
        
        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            updates, 
            { new: true, runValidators: true }
        ).select('-password');
        
        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json(updatedUser);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Error updating user" });
    }
});

/* EVENTS APIs */

// Get all events from database
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find().sort({ date: -1 }); // Get all events sorted by date (newest first)
        res.json(events);
    } catch (error) {
        console.error("Error fetching events:", error);
        res.status(500).json({ message: "Error fetching events" });
    }
});

// Get single event by ID
app.get('/api/events/:id', async (req, res) => {
    try {
        const eventId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID format' });
        }

        const event = await Event.findById(eventId);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(event);
    } catch (error) {
        console.error("Error fetching event:", error);
        res.status(500).json({ message: "Error fetching event" });
    }
});

// Add event to the database
app.post('/api/events', async (req, res) => {
    try {
        const { image, title, date, description } = req.body;

        // Validation
        if (!image || !title || !date || !description) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate date
        const eventDate = new Date(date);
        if (isNaN(eventDate.getTime())) {
            return res.status(400).json({ message: 'Invalid date format' });
        }

        // Create new event
        const newEvent = new Event({
            image,
            title,
            date: eventDate,
            description
        });

        await newEvent.save();

        res.status(201).json(newEvent);
    } catch (error) {
        console.error("Error adding event:", error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error adding event" });
    }
});

// Update event
app.put('/api/events/:id', async (req, res) => {
    try {
        const eventId = req.params.id;
        const { image, title, date, description } = req.body;
        
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID format' });
        }

        // Validate date if provided
        let eventDate;
        if (date) {
            eventDate = new Date(date);
            if (isNaN(eventDate.getTime())) {
                return res.status(400).json({ message: 'Invalid date format' });
            }
        }

        // Prepare update object
        const updates = {};
        if (image !== undefined) updates.image = image;
        if (title !== undefined) updates.title = title;
        if (date !== undefined) updates.date = eventDate;
        if (description !== undefined) updates.description = description;

        const updatedEvent = await Event.findByIdAndUpdate(
            eventId, 
            updates, 
            { new: true, runValidators: true }
        );
        
        if (!updatedEvent) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(updatedEvent);
    } catch (error) {
        console.error("Error updating event:", error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error updating event" });
    }
});

// Delete event from the database
app.delete('/api/events/:id', async (req, res) => {
    try {
        const eventId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID format' });
        }
        
        const eventToDelete = await Event.findById(eventId);
        if (!eventToDelete) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        await Event.findByIdAndDelete(eventId);
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error("Error deleting event:", error);
        res.status(500).json({ message: "Error deleting event" });
    }
});


/* PUBLICATIONS APIs */

// Get all publications from database
app.get('/api/pubs', async (req, res) => {
    try {
        const pubs = await Pubs.find().sort({ postedAt: -1 }); // Get all pubs sorted by date (newest first)
        res.json(pubs);
    } catch (error) {
        console.error("Error fetching publications:", error);
        res.status(500).json({ message: "Error fetching publications" });
    }
});

/* PUBLICATIONS APIs - CRUD Operations */

// Get single publication by ID
app.get('/api/pubs/:id', async (req, res) => {
    try {
        const pubId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(pubId)) {
            return res.status(400).json({ message: 'Invalid publication ID format' });
        }

        const pub = await Pubs.findById(pubId);
        
        if (!pub) {
            return res.status(404).json({ message: 'Publication not found' });
        }
        
        res.json(pub);
    } catch (error) {
        console.error("Error fetching publication:", error);
        res.status(500).json({ message: "Error fetching publication" });
    }
});

// Add publication to the database
app.post('/api/pubs', async (req, res) => {
    try {
        const { image, postedBy, title, postedAt, description, link } = req.body;

        // Validation
        if (!image || !postedBy || !title || !description || !link) {
            return res.status(400).json({ message: 'All fields except date are required' });
        }

        // Create new publication
        const newPub = new Pubs({
            image,
            postedBy,
            title,
            postedAt: postedAt ? new Date(postedAt) : Date.now(),
            description,
            link
        });

        await newPub.save();

        res.status(201).json(newPub);
    } catch (error) {
        console.error("Error adding publication:", error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error adding publication" });
    }
});

// Update publication
app.put('/api/pubs/:id', async (req, res) => {
    try {
        const pubId = req.params.id;
        const { image, postedBy, title, postedAt, description, link } = req.body;
        
        if (!mongoose.Types.ObjectId.isValid(pubId)) {
            return res.status(400).json({ message: 'Invalid publication ID format' });
        }

        // Prepare update object
        const updates = {};
        if (image !== undefined) updates.image = image;
        if (postedBy !== undefined) updates.postedBy = postedBy;
        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (link !== undefined) updates.link = link;
        
        // Handle date if provided
        if (postedAt !== undefined) {
            const pubDate = new Date(postedAt);
            if (isNaN(pubDate.getTime())) {
                return res.status(400).json({ message: 'Invalid date format' });
            }
            updates.postedAt = pubDate;
        }

        const updatedPub = await Pubs.findByIdAndUpdate(
            pubId, 
            updates, 
            { new: true, runValidators: true }
        );
        
        if (!updatedPub) {
            return res.status(404).json({ message: 'Publication not found' });
        }
        
        res.json(updatedPub);
    } catch (error) {
        console.error("Error updating publication:", error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: Object.values(error.errors).map(err => err.message) 
            });
        }
        
        res.status(500).json({ message: "Error updating publication" });
    }
});

// Delete publication from the database
app.delete('/api/pubs/:id', async (req, res) => {
    try {
        const pubId = req.params.id;
        
        if (!mongoose.Types.ObjectId.isValid(pubId)) {
            return res.status(400).json({ message: 'Invalid publication ID format' });
        }
        
        const pubToDelete = await Pubs.findById(pubId);
        if (!pubToDelete) {
            return res.status(404).json({ message: 'Publication not found' });
        }
        
        await Pubs.findByIdAndDelete(pubId);
        res.json({ message: 'Publication deleted successfully' });
    } catch (error) {
        console.error("Error deleting publication:", error);
        res.status(500).json({ message: "Error deleting publication" });
    }
});

/* MESSAGES APIs */

// Get all messages API
// app.get("/api/messages")

// Post a message (Note: a viewer can only post 1 message per 2 hours)
// app.post("/api/messages")

// View a message
// app.get("/api/messages/:id")


/* REQUEST APIs */

// Get all requests API
// app.get("/api/requests")

// Post a request (Note: a viewer can only post 1 request per 2 hours)
// app.post("/api/requests")

// View a request
// app.get("/api/requests/:id")



// export serverless (deploy app as serverless), comment this out when running locally
//module.exports.handler = serverless(app);

// Uncomment to run locally (for testing)
app.listen(5000, () => console.log("Server running on port 5000"));