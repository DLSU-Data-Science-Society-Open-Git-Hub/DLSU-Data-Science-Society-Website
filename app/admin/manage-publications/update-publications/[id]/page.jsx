"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import "../../../../../src/styles/admin-css/update-publications.css";
import { MANAGE_ROLES } from "@/lib/roles";

function UpdatePubs() {
    const router = useRouter();
    const { id } = useParams();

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
    const [currentImage, setCurrentImage] = useState("");
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [preview, setPreview] = useState(null);

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (id) {
            fetchPublication();
        }
    }, [id]);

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

    const fetchPublication = async () => {
        try {
            setFetching(true);
            const response = await fetch(`/api/pubs/${id}`);
            if (!response.ok) {
                throw new Error('Failed to fetch publication');
            }
            const data = await response.json();

            setFormData({
                postedBy: data.postedBy || "",
                title: data.title || "",
                postedAt: data.postedAt ? new Date(data.postedAt).toISOString().split('T')[0] : "",
                description: data.description || "",
                link: data.link || ""
            });

            setCurrentImage(data.image || "");
        } catch (err) {
            setMessage({ type: "error", text: err.message });
            console.error('Error fetching publication:', err);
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
        } catch (_) {
            setMessage({ type: "error", text: "Please enter a valid URL" });
            return;
        }

        if (imageFile) {
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!allowedTypes.includes(imageFile.type)) {
                setMessage({ type: "error", text: "Only JPEG, PNG, and GIF images are allowed" });
                return;
            }

            if (imageFile.size > 5 * 1024 * 1024) {
                setMessage({ type: "error", text: "Image size should be less than 5MB" });
                return;
            }
        }

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            const formDataToSend = new FormData();
            formDataToSend.append('postedBy', formData.postedBy.trim());
            formDataToSend.append('title', formData.title.trim());
            formDataToSend.append('postedAt', formData.postedAt || new Date().toISOString().split('T')[0]);
            formDataToSend.append('description', formData.description.trim());
            formDataToSend.append('link', formData.link.trim());

            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }

            const response = await fetch(`/api/pubs/${id}`, {
                method: 'PUT',
                body: formDataToSend,
                credentials: 'include'
            });

            const data = await response.json();

            if (response.ok) {
                if (imageFile && data.image) {
                    setCurrentImage(data.image);
                    setImageFile(null);
                    setPreview(null);
                }

                if (imageFile) {
                    document.getElementById('image').value = '';
                }

                setMessage({
                    type: "success",
                    text: "Publication updated successfully!"
                });

            } else {
                setMessage({
                    type: "error",
                    text: data.message || "Failed to update publication"
                });
            }
        } catch (error) {
            console.error("Error updating publication:", error);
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
            <div className="container-update-pubs">
                <div className="header">
                    <h1 className="update-pubs-title">ACCESS DENIED</h1>
                    <a href="/admin/manage-publications"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <div className="message error">
                        You are not allowed to update publications. Please contact an Executive Board member or the Data and Research Officer.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="container-update-pubs">
                <div className="header">
                    <h1 className="update-pubs-title">UPDATE PUBLICATION</h1>
                    <a href="/admin/manage-publications">
                        <button className="back-button">Back</button>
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
                            <p>Loading publication...</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="update-pub-form" encType="multipart/form-data">
                            {message.text && (
                                <div className={`message ${message.type}`}>
                                    {message.text}
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label">Current Image</label>
                                {currentImage && (
                                    <div className="current-image">
                                        <img
                                            src={currentImage}
                                            alt="Current publication"
                                            style={{
                                                maxWidth: '200px',
                                                maxHeight: '200px',
                                                borderRadius: '5px',
                                                marginBottom: '10px'
                                            }}
                                        />
                                    </div>
                                )}
                                <label htmlFor="image" className="form-label">New Image (Optional)</label>
                                <input
                                    type="file"
                                    id="image"
                                    name="image"
                                    onChange={handleImageChange}
                                    className="form-input"
                                    accept="image/*"
                                    disabled={loading}
                                />
                                <small className="form-help">
                                    Leave blank to keep current image. Accepted formats: JPG, PNG, GIF (Max 5MB)
                                </small>
                                {preview && (
                                    <div className="image-preview">
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            style={{
                                                maxWidth: '200px',
                                                maxHeight: '200px',
                                                marginTop: '10px',
                                                borderRadius: '5px'
                                            }}
                                        />
                                        <small className="form-help" style={{ display: 'block', marginTop: '5px' }}>
                                            This will replace the current image
                                        </small>
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="postedBy" className="form-label">Posted By (max 50 Characters)</label>
                                <input
                                    type="text"
                                    id="postedBy"
                                    name="postedBy"
                                    value={formData.postedBy}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter author or publisher name"
                                    required
                                    disabled={loading}
                                    maxLength="50"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="title" className="form-label">Title (max 25 Characters)</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter publication title"
                                    required
                                    disabled={loading}
                                    maxLength="25"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="postedAt" className="form-label">Date Posted</label>
                                <input
                                    type="date"
                                    id="postedAt"
                                    name="postedAt"
                                    value={formData.postedAt}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="description" className="form-label">Description (max 250 Characters)</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="form-textarea"
                                    placeholder="Enter publication description"
                                    rows="5"
                                    required
                                    disabled={loading}
                                    maxLength="250"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="link" className="form-label">Link</label>
                                <input
                                    type="url"
                                    id="link"
                                    name="link"
                                    value={formData.link}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="https://example.com/publication"
                                    required
                                    disabled={loading}
                                />
                                <small className="form-help">Enter the full URL to the publication</small>
                            </div>

                            <button
                                type="submit"
                                className="update-pub-button"
                                disabled={loading}
                            >
                                {loading ? "Updating..." : "Update Publication"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default UpdatePubs;