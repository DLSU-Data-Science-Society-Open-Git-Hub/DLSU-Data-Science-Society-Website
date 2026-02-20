"use client";

import React, {useState, useEffect} from "react";
import {useRouter} from "next/navigation";
import "../../../src/styles/admin-css/manage-events.css";

function ManageEvents(){
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [events, setEvents] = useState([]);
    const [error, setError] = useState(null);

    // Move function definitions BEFORE the useEffect that uses them
    
    const fetchEvents = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/api/events');
            if (!response.ok) {
                throw new Error('Failed to fetch events');
            }
            const data = await response.json();
            setEvents(data);
            setError(null);
        } 
        catch (err) {
            setError(err.message);
            console.error('Error fetching events:', err);
        } 
        finally {
            setLoading(false);
        }
    };

    const checkAuth = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/me', {
                credentials: 'include', // Important: This sends cookies
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);
                // Only fetch events after authentication is confirmed
                await fetchEvents();
            } else {
                // Not authenticated, redirect to home page
                router.push('/');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            router.push('/');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
        // Remove fetchEvents() from here since it's now called inside checkAuth
    }, []);

    const handleLogout = async () => {
        try {
            await fetch('http://localhost:5000/logout', {
                method: 'POST',
                credentials: 'include',
            });
            router.push('/');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const handleDelete = async (eventId) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/events/${eventId}`, {
                    method: 'DELETE',
                    credentials: 'include',
                });
                
                if (response.ok) {
                    setEvents(events.filter(event => event._id !== eventId));
                    alert('Event deleted successfully');
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to delete event');
                }
            } catch (err) {
                console.error('Error deleting event:', err);
                alert('Error deleting event');
            }
        }
    };

    const handleUpdate = (eventId) => {
        router.push(`/admin/manage-events/update-events/${eventId}`);
    };

    const handleAddEvent = () => {
        router.push('/admin/manage-events/add-events');
    };

    // Format date for display
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading events...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null; // Router will redirect, but just in case
    }

    return (
        <>  
            <div className="container-manage-events">
                <div className="header">
                    <h1 className="manage-events-title">MANAGE EVENTS</h1>
                    <a href="/admin"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <button 
                        className="add-events-button"
                        onClick={handleAddEvent}
                    >
                        Add Events
                    </button>
                    
                    {loading && <div className="loading">Loading events...</div>}
                    
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    <div className="events-table-container">
                        {!loading && !error && events.length === 0 ? (
                            <div className="no-events">No events found.</div>
                        ) : (
                            <table className="events-table">
                                <thead>
                                    <tr>
                                        <th>Event Name</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.map((event) => (
                                        <tr key={event._id} className="event-row">
                                            <td>{event.title}</td>
                                            <td>{formatDate(event.date)}</td>
                                            <td className="actions-cell">
                                                <button 
                                                    className="update-events-button"
                                                    onClick={() => handleUpdate(event._id)}
                                                >
                                                    Update
                                                </button>
                                                <button 
                                                    className="delete-events-button"
                                                    onClick={() => handleDelete(event._id)}
                                                >
                                                    Delete
                                                </button>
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

export default ManageEvents;