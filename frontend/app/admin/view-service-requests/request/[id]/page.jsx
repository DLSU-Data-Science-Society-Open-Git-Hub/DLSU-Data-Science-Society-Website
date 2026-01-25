"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/request.css";

function ViewRequestDetail(){
    const params = useParams();
    const requestId = params.id;
    const router = useRouter();
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [messageAlert, setMessageAlert] = useState({ type: "", text: "" });

    // Fetch request data when component mounts
    useEffect(() => {
        if (requestId) {
            fetchRequestData();
        }
    }, [requestId]);

    const fetchRequestData = async () => {
        try {
            setLoading(true);
            
            // Get token from localStorage
            const token = localStorage.getItem('token');
            
            if (!token) {
                setError("Authentication required. Please login again.");
                setLoading(false);
                return;
            }

            const response = await fetch(`http://localhost:5000/api/requests/${requestId}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                if (response.status === 401) {
                    setError("Unauthorized - Please login again");
                } else if (response.status === 403) {
                    setError("Access denied - Insufficient permissions");
                } else if (response.status === 404) {
                    setError("Request not found");
                } else if (response.status === 400) {
                    setError("Invalid request ID format");
                } else {
                    throw new Error('Failed to fetch request data');
                }
                return;
            }

            const requestData = await response.json();
            setRequest(requestData);
            setError(null);
        } catch (error) {
            console.error("Error fetching request data:", error);
            setError("Failed to load request data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this service request?')) {
            try {
                setLoading(true);
                
                // Get token from localStorage
                const token = localStorage.getItem('token');
                
                if (!token) {
                    setMessageAlert({ 
                        type: "error", 
                        text: "Authentication required. Please login again." 
                    });
                    setLoading(false);
                    return;
                }

                const response = await fetch(`http://localhost:5000/api/requests/${requestId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    setMessageAlert({ 
                        type: "success", 
                        text: "Request deleted successfully!" 
                    });
                } else {
                    const data = await response.json();
                    throw new Error(data.message || "Failed to delete request");
                }
            } catch (err) {
                console.error("Error deleting request:", err);
                setMessageAlert({ 
                    type: "error", 
                    text: err.message || "Error deleting request" 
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
            <div className="container-view-request-detail">
                <div className="header">
                    <h1 className="view-request-detail-title">REQUEST DETAILS</h1>
                    <a href="/admin/view-service-requests">
                        <button className="back-button">Back</button>
                    </a>
                </div>
                <div className="body">
                    {loading ? (
                        <div className="loading">Loading request details...</div>
                    ) : error ? (
                        <div className="error-message">Error: {error}</div>
                    ) : !request ? (
                        <div className="no-request">Request not found.</div>
                    ) : (
                        <>
                            {messageAlert.text && (
                                <div className={`message-alert ${messageAlert.type}`}>
                                    {messageAlert.text}
                                </div>
                            )}
                            
                            <div className="request-detail-card">
                                <div className="detail-section">
                                    <h3 className="section-title">Requester Information</h3>
                                    <div className="detail-grid">
                                        <div className="detail-item">
                                            <span className="detail-label">Full Name:</span>
                                            <span className="detail-value">{request.name || "N/A"}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Email Address:</span>
                                            <span className="detail-value">{request.email || "N/A"}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Date Submitted:</span>
                                            <span className="detail-value">{formatDate(request.submittedAt)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h3 className="section-title">Request Details</h3>
                                    <div className="request-content">
                                        <div className="detail-item">
                                            <span className="detail-label">Request Title:</span>
                                            <span className="detail-value title-value">{request.title || "N/A"}</span>
                                        </div>
                                        <div className="detail-item full-width">
                                            <span className="detail-label">Message/Description:</span>
                                            <div className="request-text">
                                                {request.message || "No description available."}
                                            </div>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Attached File type:</span>
                                            <div className="file-link">
                                                {request.fileType ? (
                                                    <p>{request.fileType}</p>
                                                ) : (
                                                    <span className="no-file">No file attached</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="action-buttons">
                                    <button 
                                        className="delete-request-button"
                                        onClick={handleDelete}
                                        disabled={loading || messageAlert.type === "success"}
                                    >
                                        {loading ? "Deleting..." : "Delete Request"}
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

export default ViewRequestDetail;