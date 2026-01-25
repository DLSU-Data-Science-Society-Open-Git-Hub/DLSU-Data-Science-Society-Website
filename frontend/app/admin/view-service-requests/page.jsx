"use client";

import React, {useState, useEffect} from "react";
import "../../../src/styles/admin-css/view-service-requests.css";

function ViewServiceRequests(){
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            
            // Get token from localStorage (assuming you store it there after login)
            const token = localStorage.getItem('token');
            
            if (!token) {
                throw new Error('No authentication token found');
            }

            const response = await fetch('http://localhost:5000/api/requests', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Unauthorized - Please login again');
                } else if (response.status === 403) {
                    throw new Error('Access denied - Insufficient permissions');
                } else {
                    throw new Error('Failed to fetch service requests');
                }
            }
            
            const data = await response.json();
            setRequests(data);
            setError(null);
        } 
        catch (err) {
            setError(err.message);
            console.error('Error fetching service requests:', err);
        } 
        finally {
            setLoading(false);
        }
    };

    const handleDelete = async (requestId) => {
        if (window.confirm('Are you sure you want to delete this service request?')) {
            try {
                const token = localStorage.getItem('token');
                
                const response = await fetch(`http://localhost:5000/api/requests/${requestId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    // Remove the deleted request from state
                    setRequests(requests.filter(request => request._id !== requestId));
                    alert('Service request deleted successfully');
                } else {
                    throw new Error('Failed to delete service request');
                }
            } catch (err) {
                console.error('Error deleting service request:', err);
                alert('Error deleting service request');
            }
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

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
                    {loading && <div className="loading">Loading service requests...</div>}
                    
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    <div className="requests-table-container">
                        {!loading && !error && requests.length === 0 ? (
                            <div className="no-requests">No service requests found.</div>
                        ) : (
                            <table className="requests-table">
                                <thead>
                                    <tr>
                                        <th>Request #</th>
                                        <th>Email</th>
                                        <th>Title</th>
                                        <th>Message Preview</th>
                                        <th>Date Submitted</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((request, index) => (
                                        <tr key={request._id} className="request-row">
                                            <td>{index + 1}</td>
                                            <td>{request.email || 'N/A'}</td>
                                            <td>{request.title || 'No Title'}</td>
                                            <td>
                                                {/* Show first 20 characters of message/description */}
                                                {request.message ? 
                                                    request.message.length > 20 ? 
                                                        `${request.message.substring(0, 20)}...` : 
                                                        request.message
                                                    : 'No message'
                                                }
                                            </td>
                                            <td>{formatDate(request.submittedAt)}</td>
                                            <td className="actions-cell">
                                                <div className="action-buttons">
                                                    <a href={`/admin/view-service-requests/request/${request._id}`}>
                                                        <button className="view-request-button">
                                                            View
                                                        </button>
                                                    </a>
                                                    <button 
                                                        className="delete-request-button"
                                                        onClick={() => handleDelete(request._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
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