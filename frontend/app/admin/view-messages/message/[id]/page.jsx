"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/message.css";

function ViewMessageDetail(){
    const params = useParams();
    const messageId = params.id;
    const router = useRouter();
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [messageAlert, setMessageAlert] = useState({ type: "", text: "" });

    // Fetch message data when component mounts
    useEffect(() => {
        if (messageId) {
            fetchMessageData();
        }
    }, [messageId]);

    const fetchMessageData = async () => {
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:5000/api/messages/${messageId}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    setError("Message not found");
                } else if (response.status === 400) {
                    setError("Invalid message ID format");
                } else {
                    throw new Error('Failed to fetch message data');
                }
                return;
            }

            const messageData = await response.json();
            setMessage(messageData);
            setError(null);
        } catch (error) {
            console.error("Error fetching message data:", error);
            setError("Failed to load message data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this message?')) {
            try {
                setLoading(true);
                const response = await fetch(`http://localhost:5000/api/messages/${messageId}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    setMessageAlert({ 
                        type: "success", 
                        text: "Message deleted successfully! Redirecting..." 
                    });
                    
                    // Redirect back to messages list after 2 seconds
                    setTimeout(() => {
                        router.push('/admin/view-messages');
                    }, 2000);
                } else {
                    const data = await response.json();
                    throw new Error(data.message || "Failed to delete message");
                }
            } catch (err) {
                console.error("Error deleting message:", err);
                setMessageAlert({ 
                    type: "error", 
                    text: err.message || "Error deleting message" 
                });
            } finally {
                setLoading(false);
            }
        }
    };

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
                        <button className="back-button">Back</button>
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
                        <>
                            {messageAlert.text && (
                                <div className={`message-alert ${messageAlert.type}`}>
                                    {messageAlert.text}
                                </div>
                            )}
                            
                            <div className="message-detail-card">
                                <div className="detail-section">
                                    <h3 className="section-title">Message Information</h3>
                                    <div className="detail-grid">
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
                                    <button 
                                        className="delete-message-button"
                                        onClick={handleDelete}
                                        disabled={loading || messageAlert.type === "success"}
                                    >
                                        {loading ? "Deleting..." : "Delete Message"}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

export default ViewMessageDetail;