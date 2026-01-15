"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import "../../../../src/styles/admin-css/add-events.css";

function AddEvents() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        title: "",
        image: "",
        date: "",
        description: ""
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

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

            const response = await fetch('http://localhost:5000/api/events', {
                method: 'POST',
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
                    text: "Event added successfully!" 
                });
                // Reset form
                setFormData({
                    title: "",
                    image: "",
                    date: "",
                    description: ""
                });
            } else {
                setMessage({ 
                    type: "error", 
                    text: data.message || "Failed to add event" 
                });
            }
        } catch (error) {
            console.error("Error adding event:", error);
            setMessage({ 
                type: "error", 
                text: "Network error. Please try again." 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>  
            <div className="container-add-events">
                <div className="header">
                    <h1 className="add-events-title">ADD EVENT</h1>
                    <a href="/admin/manage-events"><button className="back-button">Back</button></a>
                </div>

                <div className="body">
                    <form onSubmit={handleSubmit} className="add-event-form">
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
                            className="add-event-button"
                            disabled={loading}
                        >
                            {loading ? "Adding..." : "Add Event"}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default AddEvents;