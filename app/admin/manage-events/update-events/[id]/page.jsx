"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/update-events.css";
import { MANAGE_ROLES } from "@/lib/roles";

function UpdateEvents() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id;

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        image: null,
        date: "",
        description: ""
    });

    const [currentImageUrl, setCurrentImageUrl] = useState("");
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (id) {
            fetchEventData();
        }
    }, [id]);

    const checkAuth = async () => {
        try {
            const response = await fetch("/api/auth/me", {
                credentials: "include",
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);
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

    const fetchEventData = async () => {
        try {
            setFetching(true);
            const response = await fetch(`/api/events/${id}`);

            if (!response.ok) {
                if (response.status === 404) {
                    setMessage({ type: "error", text: "Event not found" });
                } else {
                    throw new Error("Failed to fetch event data");
                }
                return;
            }

            const eventData = await response.json();
            const formattedDate = new Date(eventData.date).toISOString().split("T")[0];

            setFormData({
                title: eventData.title || "",
                image: null,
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
            formDataToSend.append("date", formData.date);
            formDataToSend.append("description", formData.description.trim());

            if (formData.image instanceof File) {
                formDataToSend.append("image", formData.image);
            }

            const response = await fetch(`/api/events/${id}`, {
                    method: "PUT",
                    body: formDataToSend,
                    credentials: 'include',
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage({
                    type: "success",
                    text: "Event updated successfully!"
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

    const formatDisplayDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    if (loading && !isAuthenticated) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading event..</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (!MANAGE_ROLES.includes(userRole)) {
        return (
            <div className="container-update-events">
                <div className="header">
                    <h1 className="update-events-title">ACCESS DENIED</h1>
                    <a href="/admin/manage-events"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <div className="message error">
                        You are not allowed to update events. Please contact an Executive Board member or the Data and Research Officer.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-update-events">
            <div className="header">
                <h1 className="update-events-title">UPDATE EVENT</h1>
                <a href="/admin/manage-events">
                <button
                    className="back-button"
                >
                    Back
                </button>
                </a>
            </div>

            <div className="body">
                {fetching ? (
                    <div style={{
                        height: "100vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}>
                        <p>Loading event...</p>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="update-event-form"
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
                                disabled={loading}
                            />
                            {currentImageUrl && (
                                <div className="current-image-preview">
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
                            <p style={{ marginTop: "10px" }}>
                                Original Date:{" "}
                                <strong>{formatDisplayDate(formData.date)}</strong>
                            </p>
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
                                rows="5"
                                required
                                disabled={loading}
                                maxLength="250"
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
    );
}

export default UpdateEvents;