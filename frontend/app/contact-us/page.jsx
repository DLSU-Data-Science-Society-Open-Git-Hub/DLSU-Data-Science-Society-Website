"use client";

import React, { useState } from "react";
import "../../src/styles/contact-us.css";

function Contact() {
    const [showRequestForm, setShowRequestForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    
    // Message form state
    const [messageData, setMessageData] = useState({
        fname: "",
        lname: "",
        email: "",
        isDSSOfficerOrMember: false,
        title: "",
        message: ""
    });
    
    const handleRightCardClick = () => {
        setShowRequestForm(true);
        setError("");
        setSuccess("");
    };
    
    const handleLeftCardClick = () => {
        setShowRequestForm(false);
        setError("");
        setSuccess("");
    };

    const handleMessageChange = (e) => {
        const { name, value, type, checked } = e.target;
        setMessageData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleMessageSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError("");
        setSuccess("");

        try {
            // Add validation
            if (!messageData.email || !messageData.title || !messageData.message) {
                throw new Error("Email, title, and message are required");
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(messageData.email) && !messageData.email.endsWith("@dlsu.edu.ph")) {
                throw new Error("Please enter a valid email address");
            }

            // Call the API - note: using relative path since both are on same origin
            const response = await fetch("http://localhost:5000/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: messageData.email.toLowerCase(),
                    isDSSOfficerOrMember: messageData.isDSSOfficerOrMember,
                    title: messageData.title,
                    message: messageData.message
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error(data.message || "You can only post 1 message per 2 hours. Please try again later.");
                }
                if (response.status === 400) {
                    const errorMsg = data.details 
                        ? data.details.join(", ") 
                        : data.message || "Validation failed";
                    throw new Error(errorMsg);
                }
                throw new Error(data.message || "Failed to submit message");
            }

            // Success
            setSuccess("Message submitted successfully!");
            
            // Reset form
            setMessageData({
                fname: "",
                lname: "",
                email: "",
                isDSSOfficerOrMember: false,
                title: "",
                message: ""
            });

        } catch (error) {
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <div className="container-contact-us">
                <h1 className="page-title">
                    <span className="page-title-1">CONTACT </span> 
                    <span className="page-title-2">US</span>
                </h1>

                <div className="card">
                    <div 
                        className={`card-left-section ${!showRequestForm ? 'active-card' : ''}`}
                        onClick={handleLeftCardClick}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="icon-mail"></div>
                        <h2 className="left-title"> Say Hello!</h2>
                        <p className="left-description">
                            Have a message, suggestion, or just want to reach out? We'd love to hear from you!
                        </p>
                    </div>
                    <div 
                        className={`card-right-section ${showRequestForm ? 'active-card' : ''}`}
                        onClick={handleRightCardClick}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="icon-tools"></div>
                        <h3 className="right-title"> Need our Help?</h3>
                        <p className="right-description">
                            Request a service or get assistance from our team. We're here to help you get things done.
                        </p>
                    </div>
                </div>
                
                <div className="form-section-sign-up">
                    <div className="form-split-layout">
                        <div className="form-left-content">
                            <h4 className="form-title">
                                {showRequestForm ? "REQUEST OUR HELP" : "GET IN TOUCH WITH US"}
                            </h4>
                            <div className="form-group">
                                {!showRequestForm ? (
                                    // Message Form - Connected to /api/messages
                                    <form onSubmit={handleMessageSubmit}>
                                        <label htmlFor="fname">First Name:</label>
                                        <input 
                                            type="text" 
                                            id="fname" 
                                            name="fname" 
                                            placeholder="Juan"
                                            onChange={handleMessageChange}
                                        />
                                        
                                        <label htmlFor="lname">Last Name:</label>
                                        <input 
                                            type="text" 
                                            id="lname" 
                                            name="lname" 
                                            placeholder="Dela Cruz"
                                            onChange={handleMessageChange}
                                        />
                                        
                                        <label htmlFor="email">Email Address (DLSU Email):</label>
                                        <input 
                                            type="email" 
                                            id="email" 
                                            name="email"
                                            placeholder="juan_delacruz@dlsu.edu.ph"
                                            required
                                            onChange={handleMessageChange}
                                        />
                                        
                                        <label className="checkbox-label">
                                            Are you a part of DLSU DSS?
                                            <input 
                                                type="checkbox" 
                                                id="isDSSOfficerOrMember"
                                                name="isDSSOfficerOrMember" 
                                                checked={messageData.isDSSOfficerOrMember}
                                                onChange={handleMessageChange}
                                                className="isMember_checkbox"
                                            /> 
                                        </label>
                                        
                                        <label htmlFor="title">Message Title:</label>
                                        <input 
                                            type="text" 
                                            id="title" 
                                            name="title" 
                                            placeholder="Enter message title"
                                            required
                                            onChange={handleMessageChange}
                                        />
                                        
                                        <label htmlFor="message">Your Message:</label>
                                        <textarea 
                                            id="message" 
                                            name="message" 
                                            rows="15" 
                                            cols="90" 
                                            placeholder="Enter your question or message"
                                            required
                                            onChange={handleMessageChange}
                                        ></textarea>
                                        
                                        <button 
                                            type="submit" 
                                            className="submit-btn"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? "Submitting..." : "Submit Message"}
                                        </button>
                                    </form>
                                ) : (
                                    // Request Help Form
                                    <form>
                                        <label htmlFor="name">Full Name:</label>
                                        <input type="text" id="name" name="name" placeholder="Juan Dela Cruz" required></input>
                                        <label htmlFor="request-email">Email Address (Gmail or DLSU Email):</label>
                                        <input type="email" id="request-email" name="email" placeholder="juan_delacruz@dlsu.edu.ph" required></input>
                                        <label htmlFor="request-title">Request Title:</label>
                                        <input type="text" id="request-title" name="title" placeholder="Brief title of your request" required></input>
                                        <label htmlFor="request-message">Detailed Description:</label>
                                        <textarea id="request-message" name="message" rows="10" cols="90" placeholder="Please describe your request in detail" required></textarea>
                                        <label htmlFor="file">Attach Necessary File (PDF, XML, XLS, or XLSX only):</label>
                                        <input type="file" id="file" name="file" accept=".pdf,.xml,.xls,.xlsx" required></input>
                                        <button type="submit" className="submit-btn">Submit Request</button>
                                    </form>
                                )}
                            </div>
                        </div>

                        <div className="form-right-image">
                            <img 
                                src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769156715/DSS_Logo_Gradient_mnz0sn.png" 
                                alt="Contact Graphic" 
                                className="contact-image"
                            />
                        </div>
                    </div>
                </div>
                {/* Success/Error Messages */}
                {error && (
                    <div className="alert alert-error">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}
            </div>
        </>
    );
}

export default Contact;