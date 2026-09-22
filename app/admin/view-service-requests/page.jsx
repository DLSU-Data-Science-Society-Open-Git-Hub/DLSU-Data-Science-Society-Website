"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../src/styles/admin-css/view-service-requests.css";
import { MANAGE_ROLES } from "@/lib/roles";

function ViewServiceRequests(){
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            fetchRequests();
        }
    }, [isAuthenticated]);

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

    const fetchRequests = async () => {
        try {
            const response = await fetch('/api/requests', {
                method: 'GET',
                credentials: 'include',
                headers: {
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
    };

    const handleDelete = async (requestId) => {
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
                    setRequests(requests.filter(request => request._id !== requestId));
                    alert('Service request deleted successfully');
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to delete service request');
                }
            } catch (err) {
                console.error('Error deleting service request:', err);
                alert('Error deleting service request: ' + err.message);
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
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const canManage = MANAGE_ROLES.includes(userRole);

    if (loading) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading requests...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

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
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    <div className="requests-table-container">
                        {!error && requests.length === 0 ? (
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
                                                    {canManage && (
                                                        <button 
                                                            className="delete-request-button"
                                                            onClick={() => handleDelete(request._id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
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