"use client";

import React, {useState, useEffect} from "react";
import "../../../src/styles/admin-css/view-messages.css";

function ViewMessages(){
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/api/messages');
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
        finally {
            setLoading(false);
        }
    };

    const handleDelete = async (messageId) => {
        if (window.confirm('Are you sure you want to delete this message?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/messages/${messageId}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    // Remove the deleted message from state
                    setMessages(messages.filter(message => message._id !== messageId));
                    alert('Message deleted successfully');
                } else {
                    throw new Error('Failed to delete message');
                }
            } catch (err) {
                console.error('Error deleting message:', err);
                alert('Error deleting message');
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
            <div className="container-view-messages">
                <div className="header">
                    <h1 className="view-messages-title">VIEW MESSAGES</h1>
                    <a href="/admin">
                        <button className="back-button">Back</button>
                    </a>
                </div>
                <div className="body">
                    {loading && <div className="loading">Loading messages...</div>}
                    
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    <div className="messages-table-container">
                        {!loading && !error && messages.length === 0 ? (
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
                                                    <button 
                                                        className="delete-message-button"
                                                        onClick={() => handleDelete(message._id)}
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

export default ViewMessages;