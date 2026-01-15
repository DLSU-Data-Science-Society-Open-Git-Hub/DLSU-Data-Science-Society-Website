"use client";

import React, {useState, useEffect} from "react";
import "../../../src/styles/admin-css/view-messages.css";

function ViewMessages(){
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // In real implementation, this would fetch from API
    // For now, just showing empty state with structure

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
                    <div className="messages-table-container">
                        {loading ? (
                            <div className="loading">Loading messages...</div>
                        ) : error ? (
                            <div className="error-message">Error: {error}</div>
                        ) : messages.length === 0 ? (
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
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {messages.map((message) => (
                                        <tr key={message._id} className="message-row">
                                            <td>{message.messageNumber}</td>
                                            <td>{message.email}</td>
                                            <td>
                                                {message.isDSSOfficerOrMember ? 
                                                    "DSS Member" : "External"
                                                }
                                            </td>
                                            <td>{message.title}</td>
                                            <td>
                                                {new Date(message.submittedAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="actions-cell">
                                                <a href={`/admin/view-messages/message/${message._id}`}>
                                                    <button className="view-message-button">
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

export default ViewMessages;