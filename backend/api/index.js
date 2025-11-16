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
const Event = require("../models/Event");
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

// export serverless (deploy app as serverless), comment this out when running locally
module.exports.handler = serverless(app);

// Uncomment to run locally (for testing)
// app.listen(3000, () => console.log("Server running on port 3000"));