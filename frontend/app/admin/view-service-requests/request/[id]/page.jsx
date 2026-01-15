"use client";

import React, {useState, useEffect} from "react";
import { useParams } from "next/navigation";
import "../../../../../src/styles/admin-css/request.css";

function ViewRequestDetail(){
    const params = useParams();
    const requestId = params.id;
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // In real implementation, this would fetch request data by ID
    useEffect(() => {
        setLoading(false);
    }, [requestId]);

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
                    <h1 className="view-request-detail-title">SERVICE REQUEST DETAILS</h1>
                    <a href="/admin/view-service-requests">
                        <button className="back-button">Back to Requests</button>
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
                                        <span className="detail-label">Attached File:</span>
                                        <div className="file-link">
                                            {request.file ? (
                                                <a href={request.file} target="_blank" rel="noopener noreferrer">
                                                    <button className="view-file-button">
                                                        View/Download File
                                                    </button>
                                                </a>
                                            ) : (
                                                <span className="no-file">No file attached</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="action-buttons">
                                <a href="/admin/view-service-requests">
                                    <button className="back-to-list-button">
                                        Back to Requests List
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

export default ViewRequestDetail;