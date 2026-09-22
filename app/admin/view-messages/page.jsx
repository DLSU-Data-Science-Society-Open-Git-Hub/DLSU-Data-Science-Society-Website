"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../src/styles/admin-css/view-messages.css";
import { MANAGE_ROLES } from "@/lib/roles";

function ViewMessages(){
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [messages, setMessages] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            fetchMessages();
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

    const fetchMessages = async () => {
        try {
            const response = await fetch('/api/messages', {
                credentials: 'include',
            });
            if (!response.ok) {
                throw new Error('Failed to fetch messages');
            }
            const data = await response.json();
            setMessages(data);
            setError(null);
        } 
        catch (err) {
            setError(err.message);
            console.error('Error fetching messages:', err);
        }
    };

    const handleDelete = async (messageId) => {
        if (window.confirm('Are you sure you want to delete this message?')) {
            try {
                const response = await fetch(`/api/messages/${messageId}`, {
                    method: 'DELETE',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    setMessages(messages.filter(message => message._id !== messageId));
                    alert('Message deleted successfully');
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to delete message');
                }
            } catch (err) {
                console.error('Error deleting message:', err);
                alert('Error deleting message: ' + err.message);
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
                <p>Loading messages...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <>  
            <div className="container-view-messages">
                <div className="header">
                    <h1 className="view-messages-title">VIEW MESSAGES</h1>
                    <a href="/admin">
                        <button className="back-button">Back</button>
                    </a>
                </div>
                <div className="body">
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    <div className="messages-table-container">
                        {!error && messages.length === 0 ? (
                            <div className="no-messages">No messages found.</div>
                        ) : (
                            <table className="messages-table">
                                <thead>
                                    <tr>
                                        <th>Message #</th>
                                        <th>Email</th>
                                        <th>Type</th>
                                        <th>Title</th>
                                        <th>Date Submitted</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {messages.map((message, index) => (
                                        <tr key={message._id} className="message-row">
                                            <td>{index + 1}</td>
                                            <td>{message.email}</td>
                                            <td>
                                                {message.isDSSOfficerOrMember ? 
                                                    "DSS Member" : "External"
                                                }
                                            </td>
                                            <td>{message.title.slice(0,25)}</td>
                                            <td>{formatDate(message.submittedAt)}</td>
                                            <td className="actions-cell">
                                                <div className="action-buttons">
                                                    <a href={`/admin/view-messages/message/${message._id}`}>
                                                        <button className="view-message-button">
                                                            View
                                                        </button>
                                                    </a>
                                                    {canManage && (
                                                        <button 
                                                            className="delete-message-button"
                                                            onClick={() => handleDelete(message._id)}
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

export default ViewMessages;