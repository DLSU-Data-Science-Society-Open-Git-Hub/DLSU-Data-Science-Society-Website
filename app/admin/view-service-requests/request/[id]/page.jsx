"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/request.css";
import { MANAGE_ROLES } from "@/lib/roles";

function ViewRequestDetail(){
    const router = useRouter();
    const params = useParams();
    const requestId = params.id;
    
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [request, setRequest] = useState(null);
    const [error, setError] = useState(null);
    const [messageAlert, setMessageAlert] = useState({ type: "", text: "" });

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (isAuthenticated && requestId) {
            fetchRequestData();
        }
    }, [isAuthenticated, requestId]);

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

    const fetchRequestData = async () => {
        try {
            const response = await fetch(`/api/requests/${requestId}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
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
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this service request?')) {
            try {
                const response = await fetch(`/api/requests/${requestId}`, {
                    method: 'DELETE',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    setMessageAlert({ 
                        type: "success", 
                        text: "Request deleted successfully!" 
                    });
                    
                    setTimeout(() => {
                        router.push('/admin/view-service-requests');
                    }, 2000);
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
                <p>Loading request...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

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
                    {error ? (
                        <div className="error-message">Error: {error}</div>
                    ) : !request ? (
                        <div style={{
                            height: "100vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}>
                            <p>Loading request...</p>
                        </div>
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

                                {canManage && (
                                    <div className="action-buttons">
                                        <button 
                                            className="delete-request-button"
                                            onClick={handleDelete}
                                            disabled={messageAlert.type === "success"}
                                        >
                                            Delete Request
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

export default ViewRequestDetail;