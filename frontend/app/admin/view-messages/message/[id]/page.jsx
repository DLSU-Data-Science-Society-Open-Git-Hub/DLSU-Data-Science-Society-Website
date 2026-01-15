"use client";

import React, {useState, useEffect} from "react";
import { useParams } from "next/navigation";
import "../../../../../src/styles/admin-css/message.css";

function ViewMessageDetail(){
    const params = useParams();
    const messageId = params.id;
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // In real implementation, this would fetch message data by ID
    useEffect(() => {
        setLoading(false);
    }, [messageId]);

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <>  
            <div className="container-view-message-detail">
                <div className="header">
                    <h1 className="view-message-detail-title">MESSAGE DETAILS</h1>
                    <a href="/admin/view-messages">
                        <button className="back-button">Back to Messages</button>
                    </a>
                </div>
                <div className="body">
                    {loading ? (
                        <div className="loading">Loading message details...</div>
                    ) : error ? (
                        <div className="error-message">Error: {error}</div>
                    ) : !message ? (
                        <div className="no-message">Message not found.</div>
                    ) : (
                        <div className="message-detail-card">
                            <div className="detail-section">
                                <h3 className="section-title">Message Information</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">Message Number:</span>
                                        <span className="detail-value">{message.messageNumber || "N/A"}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Submitted By:</span>
                                        <span className="detail-value">{message.email || "N/A"}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">User Type:</span>
                                        <span className="detail-value">
                                            {message.isDSSOfficerOrMember ? 
                                                "DSS Officer/Member" : "External User"
                                            }
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Date Submitted:</span>
                                        <span className="detail-value">{formatDate(message.submittedAt)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h3 className="section-title">Message Content</h3>
                                <div className="message-content">
                                    <div className="detail-item">
                                        <span className="detail-label">Title:</span>
                                        <span className="detail-value title-value">{message.title || "N/A"}</span>
                                    </div>
                                    <div className="detail-item full-width">
                                        <span className="detail-label">Message:</span>
                                        <div className="message-text">
                                            {message.message || "No message content available."}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="action-buttons">
                                <a href="/admin/view-messages">
                                    <button className="back-to-list-button">
                                        Back to Messages List
                                    </button>
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default ViewMessageDetail;