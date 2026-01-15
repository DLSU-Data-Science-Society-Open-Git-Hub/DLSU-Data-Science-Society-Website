"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/update-events.css";

function UpdateEvents() {
    const params = useParams();
    const id = params.id;
    const router = useRouter();
    const [formData, setFormData] = useState({
        title: "",
        image: "",
        date: "",
        description: ""
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Fetch event data when component mounts
    useEffect(() => {
        if (id) {
            fetchEventData();
        }
    }, [id]);

    const fetchEventData = async () => {
        try {
            setFetching(true);
            const response = await fetch(`http://localhost:5000/api/events/${id}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    setMessage({ type: "error", text: "Event not found" });
                } else {
                    throw new Error('Failed to fetch event data');
                }
                return;
            }

            const eventData = await response.json();
            
            // Format date for input field
            const formattedDate = new Date(eventData.date).toISOString().split('T')[0];
            
            setFormData({
                title: eventData.title || "",
                image: eventData.image || "",
                date: formattedDate,
                description: eventData.description || ""
            });
            setMessage({ type: "", text: "" });
        } catch (error) {
            console.error("Error fetching event data:", error);
            setMessage({ 
                type: "error", 
                text: "Failed to load event data. Please try again." 
            });
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.title.trim()) {
            setMessage({ type: "error", text: "Event title is required" });
            return;
        }
        
        if (!formData.image.trim()) {
            setMessage({ type: "error", text: "Image URL is required" });
            return;
        }

        if (!formData.date) {
            setMessage({ type: "error", text: "Event date is required" });
            return;
        }

        if (!formData.description.trim()) {
            setMessage({ type: "error", text: "Event description is required" });
            return;
        }

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            const response = await fetch(`http://localhost:5000/api/events/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: formData.title.trim(),
                    image: formData.image.trim(),
                    date: formData.date,
                    description: formData.description.trim()
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ 
                    type: "success", 
                    text: "Event updated successfully! Redirecting..." 
                });
                
                // Redirect back to manage events after 2 seconds
                setTimeout(() => {
                    router.push('/admin/manage-events');
                }, 2000);
            } else {
                setMessage({ 
                    type: "error", 
                    text: data.message || "Failed to update event" 
                });
            }
        } catch (error) {
            console.error("Error updating event:", error);
            setMessage({ 
                type: "error", 
                text: "Network error. Please try again." 
            });
        } finally {
            setLoading(false);
        }
    };

    // Format date for display
    const formatDisplayDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <>  
            <div className="container-update-events">
                <div className="header">
                    <h1 className="update-events-title">UPDATE EVENT</h1>
                    <a href="/admin/manage-events"><button className="back-button">Back</button></a>
                </div>

                <div className="body">
                    {fetching ? (
                        <div className="loading">Loading event data...</div>
                    ) : (
                        <form onSubmit={handleSubmit} className="update-event-form">
                            {message.text && (
                                <div className={`message ${message.type}`}>
                                    {message.text}
                                </div>
                            )}
                            
                            <div className="form-group">
                                <label htmlFor="title" className="form-label">Event Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter event title"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="image" className="form-label">Image URL</label>
                                <input
                                    type="text"
                                    id="image"
                                    name="image"
                                    value={formData.image}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter image URL or file path"
                                    required
                                    disabled={loading}
                                />
                                <small className="form-help">Enter the path or URL to the event image</small>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="date" className="form-label">Event Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                    disabled={loading}
                                />
                                <p style={{ marginTop: "10px" }}>
                                    Original Date: <strong>{formatDisplayDate(formData.date)}</strong>
                                </p>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="description" className="form-label">Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="form-textarea"
                                    placeholder="Enter event description"
                                    rows="5"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            
                            <button 
                                type="submit" 
                                className="update-event-button"
                                disabled={loading}
                            >
                                {loading ? "Updating..." : "Update Event"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default UpdateEvents;