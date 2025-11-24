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

const react = require('react');
const {renderToString} = require('react-dom/server');

const app = express();
dotenv.config();

/* IMPORT MODELS */
const Event = require("../models/Events");
const Message = require("../models/Message");
const Pubs = require("../models/Pubs");
const DatasetRequest = require("../models/Request");
const User = require("../models/User");


/* MIDDLEWARE */

// converts JSX (which node JS does not understand), to normal Javascript only for this file.
require('@babel/register')({
  presets: ['@babel/preset-react']
});

app.use(express.json());
app.use(cors());
app.use(cookieParser());

app.use('/public', express.static(path.join(__dirname, '../frontend/public')));
app.use('/styles', express.static(path.join(__dirname, '../frontend/src/styles')));

// connection to db
async function connectDB(){
    try{
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log("MongoDB connected");
    }
    catch (err){
        console.error("Database connection error:", err);
    }
}

connectDB();


/* USER AUTHENTICATION AND AUTHORIZATION */

app.post('/signup', async (req, res) => {
    try {
        // get email and pw
        const { email, password } = req.body;

        // validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        // >=1 chars non whitespace + '@' + >1 chars non whitespace + '.' + >=1 chars non whitespace
            // ***unsure if this should be stricter
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!(emailRegex.test(email))) {
            return res.status(400).json({ message: 'Invalid email' });
        }

        // check for dupes
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({message:'User already exist'});
        }

        // hash pw
        let saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // save to db
        const newUser = new User({
            email,
            password: hashedPassword,
        });
        await newUser.save();

        // create token
        const token = jwt.sign(
            // payload
            { id: newUser._id, email: newUser.email },
            // secret
            process.env.JWT_SECRET,
            // expiry
            { expiresIn: '1h' }
        );

        // send response
        res.status(201).json({
            message: 'User created successfully',
            email,
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'User creation unsuccessful'
        });
    }
});

app.post('/login', async (req, res) => {
    try {
        // get credentials from request body
        const { email, password } = req.body;

        // basic validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // find user by email
        const user = await User.findOne({ email });

        /* will not return specific error message for security reasons */

        // if user doesn't exist, return error
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // compare provided password with stored hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            // payload
            { id: user._id, email: user.email },
            // secret
            process.env.JWT_SECRET,
            // expiry
            { expiresIn: '1h' }
        );

        // send response
        res.status(200).json({
            message: 'Login successful',
            email: user.email,
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Login unsuccessful'
        });
    }
});

// api routes (OUTLINE)

// export serverless (deploy app as serverless), comment this out when running locally
//module.exports.handler = serverless(app);

// Uncomment to run locally (for testing)
app.listen(5173, () => console.log("Server running on port 5173"));