"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../../../../src/styles/admin-css/add-events.css";
import { MANAGE_ROLES } from "@/lib/roles";

function AddEvents() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        image: null,
        date: "",
        description: ""
    });

    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch("/api/auth/me", {
                credentials: "include",
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);

                if (!MANAGE_ROLES.includes(data.user.role)) {
                    router.push("/admin/manage-events");
                }
            } else {
                router.push("/");
            }
        } catch (error) {
            console.error("Auth check failed:", error);
            router.push("/");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch("/logout", {
                method: "POST",
                credentials: "include",
            });
            router.push("/");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;

        if (type === "file") {
            setFormData((prev) => ({
                ...prev,
                [name]: files[0],
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            setMessage({ type: "error", text: "Event title is required" });
            return;
        }

        if (!formData.image) {
            setMessage({ type: "error", text: "Please select an image file" });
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

            const formDataToSend = new FormData();
            formDataToSend.append("title", formData.title.trim());
            formDataToSend.append("image", formData.image);
            formDataToSend.append("date", formData.date);
            formDataToSend.append("description", formData.description.trim());

            const response = await fetch("/api/events", {
                method: "POST",
                body: formDataToSend,
                credentials: "include",
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({
                    type: "success",
                    text: "Event added successfully!",
                });

                setFormData({
                    title: "",
                    image: null,
                    date: "",
                    description: "",
                });

                const fileInput = document.getElementById("image");
                if (fileInput) fileInput.value = "";
            } else {
                setMessage({
                    type: "error",
                    text: data.message || "Failed to add event",
                });
            }
        } catch (error) {
            console.error("Error adding event:", error);
            setMessage({
                type: "error",
                text: "Network error. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading && !isAuthenticated) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading event...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (!MANAGE_ROLES.includes(userRole)) {
        return (
            <div className="container-add-events">
                <div className="header">
                    <h1 className="add-events-title">ACCESS DENIED</h1>
                    <a href="/admin/manage-events"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <div className="message error">
                        You are not allowed to add events. Please contact an Executive Board member or the Data and Research Officer.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-add-events">
            <div className="header">
                <h1 className="add-events-title">ADD EVENT</h1>
                <a href="/admin/manage-events">
                <button
                    className="back-button"
                >
                    Back
                </button>
                </a>
            </div>

            <div className="body">
                <form
                    onSubmit={handleSubmit}
                    className="add-event-form"
                    encType="multipart/form-data"
                >
                    {message.text && (
                        <div className={`message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="title" className="form-label">
                            Event Title (max 50 Characters)
                        </label>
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
                            maxLength="50"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="image" className="form-label">
                            Event Image
                        </label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            onChange={handleChange}
                            className="form-input"
                            accept="image/*"
                            required
                            disabled={loading}
                        />
                        <small className="form-help">
                            Accepted formats: JPG, PNG, GIF (Max 5MB)
                        </small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="date" className="form-label">
                            Event Date
                        </label>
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
                        <label htmlFor="description" className="form-label">
                            Description (max 250 Characters)
                        </label>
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
                            maxLength="250"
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
    );
}

export default AddEvents;