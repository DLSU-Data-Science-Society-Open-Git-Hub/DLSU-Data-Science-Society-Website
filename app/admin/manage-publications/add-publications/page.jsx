"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../../../../src/styles/admin-css/add-publications.css";
import { MANAGE_ROLES } from "@/lib/roles";

function AddPubs() {
    const router = useRouter();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    const [formData, setFormData] = useState({
        postedBy: "",
        title: "",
        postedAt: "",
        description: "",
        link: ""
    });

    const [imageFile, setImageFile] = useState(null);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [preview, setPreview] = useState(null);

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
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!imageFile) {
            setMessage({ type: "error", text: "Please select an image file" });
            return;
        }

        if (!formData.postedBy.trim()) {
            setMessage({ type: "error", text: "Posted By field is required" });
            return;
        }

        if (!formData.title.trim()) {
            setMessage({ type: "error", text: "Title is required" });
            return;
        }

        if (!formData.description.trim()) {
            setMessage({ type: "error", text: "Description is required" });
            return;
        }

        if (!formData.link.trim()) {
            setMessage({ type: "error", text: "Link is required" });
            return;
        }

        try {
            new URL(formData.link);
        } catch {
            setMessage({ type: "error", text: "Please enter a valid URL" });
            return;
        }

        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
        if (!allowedTypes.includes(imageFile.type)) {
            setMessage({ type: "error", text: "Only JPEG, PNG, and GIF images are allowed" });
            return;
        }

        if (imageFile.size > 5 * 1024 * 1024) {
            setMessage({ type: "error", text: "Image size should be less than 5MB" });
            return;
        }

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            const formDataToSend = new FormData();
            formDataToSend.append("postedBy", formData.postedBy.trim());
            formDataToSend.append("title", formData.title.trim());
            formDataToSend.append(
                "postedAt",
                formData.postedAt || new Date().toISOString().split("T")[0]
            );
            formDataToSend.append("description", formData.description.trim());
            formDataToSend.append("link", formData.link.trim());
            formDataToSend.append("image", imageFile);

            const response = await fetch("/api/pubs", {
                method: "POST",
                body: formDataToSend,
                credentials: 'include',
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({
                    type: "success",
                    text: "Publication added successfully!"
                });

                setFormData({
                    postedBy: "",
                    title: "",
                    postedAt: "",
                    description: "",
                    link: ""
                });

                setImageFile(null);
                setPreview(null);

                const fileInput = document.getElementById("image");
                if (fileInput) fileInput.value = "";
            } else {
                setMessage({
                    type: "error",
                    text: data.message || "Failed to add publication"
                });
            }
        } catch (error) {
            console.error("Error adding publication:", error);
            setMessage({
                type: "error",
                text: "Network error. Please try again."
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
                <p>Loading publication...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (!MANAGE_ROLES.includes(userRole)) {
        return (
            <div className="container-add-pubs">
                <div className="header">
                    <h1 className="add-pubs-title">ACCESS DENIED</h1>
                    <a href="/admin/manage-publications"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <div className="message error">
                        You are not allowed to add publications. Please contact an Executive Board member or the Data and Research Officer.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-add-pubs">
            <div className="header">
                <h1 className="add-pubs-title">ADD PUBLICATION</h1>
                <a href="/admin/manage-publications">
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
                    className="add-pub-form"
                    encType="multipart/form-data"
                >
                    {message.text && (
                        <div className={`message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="image" className="form-label">
                            Publication Image
                        </label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            onChange={handleImageChange}
                            className="form-input"
                            accept="image/*"
                            required
                            disabled={loading}
                        />
                        {preview && (
                            <div className="image-preview">
                                <img
                                    src={preview}
                                    alt="Preview"
                                    style={{
                                        maxWidth: "200px",
                                        maxHeight: "200px",
                                        marginTop: "10px",
                                        borderRadius: "5px"
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="postedBy" className="form-label">
                            Posted By (max 50 Characters)
                        </label>
                        <input
                            type="text"
                            id="postedBy"
                            name="postedBy"
                            value={formData.postedBy}
                            onChange={handleChange}
                            className="form-input"
                            required
                            disabled={loading}
                            maxLength="50"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="title" className="form-label">
                            Title (max 25 Characters)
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
                            maxLength="25"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="postedAt" className="form-label">
                            Date Posted (Optional)
                        </label>
                        <input
                            type="date"
                            id="postedAt"
                            name="postedAt"
                            value={formData.postedAt}
                            onChange={handleChange}
                            className="form-input"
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
                            rows="5"
                            required
                            disabled={loading}
                            maxLength="250"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="link" className="form-label">
                            Link
                        </label>
                        <input
                            type="url"
                            id="link"
                            name="link"
                            value={formData.link}
                            onChange={handleChange}
                            className="form-input"
                            required
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="add-pub-button"
                        disabled={loading}
                    >
                        {loading ? "Adding..." : "Add Publication"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AddPubs;