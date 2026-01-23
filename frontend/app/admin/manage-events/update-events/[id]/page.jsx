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
        image: null,
        date: "",
        description: ""
    });
    const [currentImageUrl, setCurrentImageUrl] = useState("");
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
                image: null, // Don't pre-populate file input
                date: formattedDate,
                description: eventData.description || ""
            });
            setCurrentImageUrl(eventData.image || "");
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
        const { name, value, type, files } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            setFormData({
                ...formData,
                [name]: file
            });
        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.title.trim()) {
            setMessage({ type: "error", text: "Event title is required" });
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

            // Create FormData for file upload
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title.trim());
            formDataToSend.append('date', formData.date);
            formDataToSend.append('description', formData.description.trim());
            
            // Only append image if a new file was selected
            if (formData.image instanceof File) {
                formDataToSend.append('image', formData.image);
            }

            const response = await fetch(`http://localhost:5000/api/events/${id}`, {
                method: 'PUT',
                body: formDataToSend,
                // Don't set Content-Type header - let browser set it with boundary
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ 
                    type: "success", 
                    text: "Event updated successfully! Redirecting..." 
                });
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
                        <form onSubmit={handleSubmit} className="update-event-form" encType="multipart/form-data">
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
                                <label htmlFor="image" className="form-label">Event Image</label>
                                <input
                                    type="file"
                                    id="image"
                                    name="image"
                                    onChange={handleChange}
                                    className="form-input"
                                    accept="image/*"
                                    disabled={loading}
                                />
                                <small className="form-help">
                                    Select new image to update (JPG, PNG, GIF, Max 5MB). Leave empty to keep current image.
                                </small>
                                {currentImageUrl && (
                                    <div className="current-image-preview">
                                        <p style={{ margin: "10px 0 5px 0" }}>Current Image:</p>
                                        <img 
                                            src={currentImageUrl} 
                                            alt="Current event" 
                                            style={{ 
                                                maxWidth: "200px", 
                                                maxHeight: "150px",
                                                borderRadius: "5px",
                                                border: "1px solid #ddd"
                                            }} 
                                        />
                                    </div>
                                )}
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