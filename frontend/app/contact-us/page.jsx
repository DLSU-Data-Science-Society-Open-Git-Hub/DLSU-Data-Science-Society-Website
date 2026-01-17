"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/contact-us.css"

function Contact(){
    return (
        <>
            <div className="container-contact-us">
                <h1 className="page-title">Contact Us</h1>

                <div className="card">
                    <div className="card-left-section">
                        <h2 className="left-title"> Say Hello!</h2>
                        <p className="left-description">
                            Have a message, suggestion, or just want to reach out? We'd love to hear from you!
                        </p>
                    </div>
                    <div className="card-right-section">
                        <h3 className="right-title"> Need our Help?</h3>
                        <p className="right-description">
                            Request a service or get assistance from our team —— we're here to help you get things done.
                        </p>
                    </div>
                </div>
                <div className="form-section-sign-up">
                    <h4 className="form-title">GET IN TOUCH WITH US</h4>
                    <div className="form-group">
                        <form>
                            <label for="fname">First Name:</label>
                            <input type="text" id="fname" name="fname" placeholder="Jane"></input>
                            <label for="lname">Last Name:</label>
                            <input type="text" id="lname" name="lname" placeholder="Smitherton"></input>
                            <label for="email">Email Address:</label>
                            <input type="email" id="email" name="email" placeholder="jane_smitherton@dlsu.edu.ph"></input>
                            <label for="your-message">Your Message:</label>
                            {/* Adjust rows and cols to text area as needed */}
                            <textarea id="your-message" name="your-message" rows="15" cols="90" placeholder="Enter your question or message"></textarea>
                            {/* Change reference here later */}
                            <button type="submit" className="submit-btn">Submit Message</button>
                            <button type="button" className="request-btn">Request Help</button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Contact;