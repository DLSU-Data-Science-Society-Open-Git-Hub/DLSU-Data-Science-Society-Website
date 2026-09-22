"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/message.css";
import { MANAGE_ROLES } from "@/lib/roles";

function ViewMessageDetail(){
    const router = useRouter();
    const params = useParams();
    const messageId = params.id;
    
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);
    const [messageAlert, setMessageAlert] = useState({ type: "", text: "" });

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (isAuthenticated && messageId) {
            fetchMessageData();
        }
    }, [isAuthenticated, messageId]);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);
            } else {
                router.push('/');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            router.push('/');
        } finally {
            setLoading(false);
        }
    };

    const fetchMessageData = async () => {
        try {
            const response = await fetch(`/api/messages/${messageId}`, {
                credentials: 'include',
            });
            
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
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this message?')) {
            try {
                const response = await fetch(`/api/messages/${messageId}`, {
                    method: 'DELETE',
                    credentials: 'include',
                });
                
                if (response.ok) {
                    setMessageAlert({ 
                        type: "success", 
                        text: "Message deleted successfully!"
                    });
                    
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
            }
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/logout', {
                method: 'POST',
                credentials: 'include',
            });
            router.push('/');
        } catch (error) {
            console.error('Logout failed:', error);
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

    const canManage = MANAGE_ROLES.includes(userRole);

    if (loading && !isAuthenticated) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading message...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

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
                    {!message && !error ? (
                        <div style={{
                            height: "100vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}>
                            <p>Loading message...</p>
                        </div>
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

                                {canManage && (
                                    <div className="action-buttons">
                                        <button 
                                            className="delete-message-button"
                                            onClick={handleDelete}
                                            disabled={messageAlert.type === "success"}
                                        >
                                            Delete Message
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

export default ViewMessageDetail;