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
    
    // Request form state
    const [requestData, setRequestData] = useState({
        name: "",
        email: "",
        title: "",
        message: "",
        file: null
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

    const handleRequestChange = (e) => {
        const { name, value, type, files } = e.target;
        if (type === 'file') {
            setRequestData(prev => ({
                ...prev,
                file: files[0]
            }));
        } else {
            setRequestData(prev => ({
                ...prev,
                [name]: value
            }));
        }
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
            if (!emailRegex.test(messageData.email) || !messageData.email.endsWith("@dlsu.edu.ph")) {
                throw new Error("Please enter a valid email address");
            }

            // Call the API - note: using relative path since both are on same origin
            const response = await fetch("/api/messages", {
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

    const handleRequestSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError("");
        setSuccess("");

        try {
            // Validation
            if (!requestData.name || !requestData.email || !requestData.title || !requestData.message) {
                throw new Error("All fields are required");
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(requestData.email)) {
                throw new Error("Please enter a valid email address");
            }

            // Create FormData for file upload (if file exists)
            const formData = new FormData();
            formData.append('name', requestData.name);
            formData.append('email', requestData.email.toLowerCase());
            formData.append('title', requestData.title);
            formData.append('message', requestData.message);
            
            // Only append file if one was selected
            if (requestData.file) {
                // Check file size (10MB limit)
                if (requestData.file.size > 10 * 1024 * 1024) {
                    throw new Error("File size must be less than 10MB");
                }

                // Check file type
                const allowedTypes = ['application/pdf', 'text/xml', 'application/vnd.ms-excel', 
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'text/csv', 'application/json', 'text/plain'];
                if (!allowedTypes.includes(requestData.file.type)) {
                    throw new Error("Only PDF, XML, XLS, XLSX, CSV, JSON, and TXT files are allowed");
                }

                // Check file extension
                const fileName = requestData.file.name.toLowerCase();
                const allowedExtensions = ['.pdf', '.xml', '.xls', '.xlsx', '.csv', '.json', '.txt'];
                const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));
                if (!hasValidExtension) {
                    throw new Error("Invalid file extension. Allowed: .pdf, .xml, .xls, .xlsx, .csv, .json, .txt");
                }

                formData.append('file', requestData.file);
            }

            // Call the API
            const response = await fetch("/api/requests", {
                method: "POST",
                body: formData,
                // Note: Don't set Content-Type header for FormData, browser sets it automatically with boundary
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error(data.message || "You can only submit 1 request per 2 hours. Please try again later.");
                }
                if (response.status === 400) {
                    const errorMsg = data.details 
                        ? data.details.join(", ") 
                        : data.message || "Validation failed";
                    throw new Error(errorMsg);
                }
                throw new Error(data.message || "Failed to submit request");
            }

            // Success
            setSuccess("Request submitted successfully! A confirmation email has been sent.");
            
            // Reset form
            setRequestData({
                name: "",
                email: "",
                title: "",
                message: "",
                file: null
            });

            // Clear file input
            const fileInput = document.getElementById('file');
            if (fileInput) fileInput.value = '';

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
                                            value={messageData.fname}
                                            onChange={handleMessageChange}
                                        />
                                        
                                        <label htmlFor="lname">Last Name:</label>
                                        <input 
                                            type="text" 
                                            id="lname" 
                                            name="lname" 
                                            placeholder="Dela Cruz"
                                            value={messageData.lname}
                                            onChange={handleMessageChange}
                                        />
                                        
                                        <label htmlFor="email">Email Address (DLSU Email):</label>
                                        <input 
                                            type="email" 
                                            id="email" 
                                            name="email"
                                            placeholder="juan_delacruz@dlsu.edu.ph"
                                            required
                                            value={messageData.email}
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
                                            value={messageData.title}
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
                                            value={messageData.message}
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
                                    <form onSubmit={handleRequestSubmit}>
                                        <label htmlFor="name">Full Name:</label>
                                        <input 
                                            type="text" 
                                            id="name" 
                                            name="name" 
                                            placeholder="Juan Dela Cruz" 
                                            required
                                            value={requestData.name}
                                            onChange={handleRequestChange}
                                        />
                                        <label htmlFor="request-email">Email Address (Gmail or DLSU Email):</label>
                                        <input 
                                            type="email" 
                                            id="request-email" 
                                            name="email" 
                                            placeholder="juan_delacruz@dlsu.edu.ph" 
                                            required
                                            value={requestData.email}
                                            onChange={handleRequestChange}
                                        />
                                        <label htmlFor="request-title">Request Title:</label>
                                        <input 
                                            type="text" 
                                            id="request-title" 
                                            name="title" 
                                            placeholder="Brief title of your request" 
                                            required
                                            value={requestData.title}
                                            onChange={handleRequestChange}
                                        />
                                        <label htmlFor="request-message">Detailed Description:</label>
                                        <textarea 
                                            id="request-message" 
                                            name="message" 
                                            rows="10" 
                                            cols="90" 
                                            placeholder="Please describe your request in detail" 
                                            required
                                            value={requestData.message}
                                            onChange={handleRequestChange}
                                        ></textarea>
                                        <label htmlFor="file">Attach Necessary File (Optional - PDF, XML, XLS, XLSX, CSV, JSON, TXT only - max 10MB):</label>
                                        <input 
                                            type="file" 
                                            id="file" 
                                            name="file" 
                                            accept=".pdf,.xml,.xls,.xlsx,.csv,.json,.txt" 
                                            onChange={handleRequestChange}
                                        />
                                        {requestData.file && (
                                            <div style={{ 
                                                marginTop: '5px', 
                                                fontSize: '14px', 
                                                color: '#666',
                                                backgroundColor: '#f0f0f0',
                                                padding: '8px',
                                                borderRadius: '4px'
                                            }}>
                                                Selected file: {requestData.file.name} ({(requestData.file.size / 1024).toFixed(2)} KB)
                                            </div>
                                        )}
                                        <button 
                                            type="submit" 
                                            className="submit-btn"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? "Submitting..." : "Submit Request"}
                                        </button>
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
                <div className="alert-container">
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
            </div>
        </>
    );
}

export default Contact;