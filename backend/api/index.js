// import libraries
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

const app = express();
dotenv.config();

// import the models
const Event = require("../models/Events");
const Message = require("../models/Message");
const Pubs = require("../models/Pubs");
const DatasetRequest = require("../models/Request");
const User = require("../models/User");

// NOTE: Use this command in your folder's cmd to install the libraries once you clone this git repo: 
// npm install

// middleware
app.use(express.json());
app.use(cors());
app.use(cookieParser());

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

// declaring cookies and session (login and signup ng officer) (FOCUSSSSSSSSS)
// My MongoDB will be Used

// server-side routes (FOCUSSSSSS)
// dss-website/ -> home
// dss-website/about -> about us page 

// api routes (OUTLINE)

// signup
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


// export serverless (deploy app as serverless), comment this out when running locally
module.exports.handler = serverless(app);

// Uncomment to run locally (for testing)
// app.listen(3000, () => console.log("Server running on port 3000"));