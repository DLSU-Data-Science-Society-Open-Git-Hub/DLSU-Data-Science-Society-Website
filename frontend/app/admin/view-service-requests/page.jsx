"use client";

import React, {useState, useEffect} from "react";
import "../../../src/styles/admin-css/view-service-requests.css";

function ViewServiceRequests(){
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // In real implementation, this would fetch from API

    return (
        <>  
            <div className="container-view-requests">
                <div className="header">
                    <h1 className="view-requests-title">VIEW SERVICE REQUESTS</h1>
                    <a href="/admin">
                        <button className="back-button">Back</button>
                    </a>
                </div>
                <div className="body">
                    <div className="requests-table-container">
                        {loading ? (
                            <div className="loading">Loading service requests...</div>
                        ) : error ? (
                            <div className="error-message">Error: {error}</div>
                        ) : requests.length === 0 ? (
                            <div className="no-requests">No service requests found.</div>
                        ) : (
                            <table className="requests-table">
                                <thead>
                                    <tr>
                                        <th>Email</th>
                                        <th>Title</th>
                                        <th>Date Submitted</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((request) => (
                                        <tr key={request._id} className="request-row">
                                            <td>{request.email}</td>
                                            <td>{request.title}</td>
                                            <td>
                                                {new Date(request.submittedAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="actions-cell">
                                                <a href={`/admin/view-service-requests/request/${request._id}`}>
                                                    <button className="view-request-button">
                                                        View
                                                    </button>
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default ViewServiceRequests;