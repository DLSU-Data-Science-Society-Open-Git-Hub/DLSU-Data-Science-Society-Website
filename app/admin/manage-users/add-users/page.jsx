"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../../../../src/styles/admin-css/add-users.css";
import { MANAGE_ROLES } from "@/lib/roles";

function AddUsers() {
    const router = useRouter();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    const [formData, setFormData] = useState({
        email: "",
        fullName: "",
        role: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);

                if (!MANAGE_ROLES.includes(data.user.role)) {
                    router.push('/admin/manage-users');
                }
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
            if (!file.type.startsWith('image/')) {
                setMessage({ type: "error", text: "Please upload an image file" });
                return;
            }
            
            if (file.size > 5 * 1024 * 1024) {
                setMessage({ type: "error", text: "Image size should be less than 5MB" });
                return;
            }

            setImageFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
            
            setMessage({ type: "", text: "" });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.fullName.trim()) {
            setMessage({ type: "error", text: "Full name is required" });
            return;
        }

        if (!formData.email.trim()) {
            setMessage({ type: "error", text: "Email is required" });
            return;
        }

        if (!formData.role) {
            setMessage({ type: "error", text: "Please select a role" });
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setMessage({ type: "error", text: "Please enter a valid email address" });
            return;
        }

        if (!formData.email.toLowerCase().endsWith("@dlsu.edu.ph")) {
            setMessage({ type: "error", text: "Please enter a valid DLSU email address" });
            return;
        }

        if (imageFile) {
            const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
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
            formDataToSend.append('email', formData.email.trim());
            formDataToSend.append('fullName', formData.fullName.trim());
            formDataToSend.append('role', formData.role.toLowerCase().trim());
            
            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }

            const response = await fetch('/api/users', {
                method: 'POST',
                body: formDataToSend,
                credentials: 'include',
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({
                    type: "success",
                    text: "User added successfully!"
                });
                setFormData({
                    email: "",
                    fullName: "",
                    role: "",
                });
                setImageFile(null);
                setImagePreview(null);
                const fileInput = document.getElementById('image');
                if (fileInput) fileInput.value = '';
            } else {
                setMessage({
                    type: "error",
                    text: data.message || "Failed to add user"
                });
            }
        } catch (error) {
            console.error("Error adding user:", error);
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
                <p>Loading user...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (!MANAGE_ROLES.includes(userRole)) {
        return (
            <div className="container-add-users">
                <div className="header">
                    <h1 className="add-users-title">ACCESS DENIED</h1>
                    <a href="/admin/manage-users"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <div className="message error">
                        You are not allowed to add users. Please contact an Executive Board member or the Data and Research Officer.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="container-add-users">
                <div className="header">
                    <h1 className="add-users-title">ADD USERS</h1>
                    <a href="/admin/manage-users"><button className="back-button">Back</button></a>
                </div>

                <div className="body">
                    <form 
                        onSubmit={handleSubmit} 
                        className="add-user-form"
                        encType="multipart/form-data"
                    >
                        {message.text && (
                            <div className={`message ${message.type}`}>
                                {message.text}
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="fullName" className="form-label">Full Name (max 50 Characters) <span className="required">*</span></label>
                            <input
                                type="text"
                                id="fullName"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Enter full name"
                                required
                                disabled={loading}
                                maxLength="50"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email" className="form-label">Email Address <span className="required">*</span></label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Enter DLSU email address"
                                required
                                disabled={loading}
                            />
                            <small className="form-help">Must be a valid @dlsu.edu.ph email address</small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="role" className="form-label">Role <span className="required">*</span></label>
                            <select
                                id="role"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="form-select"
                                required
                                disabled={loading}
                            >
                                <option value="">Select a role</option>
                                <option value="president">President</option>
                                <option value="vice president">Vice President</option>
                                <option value="secretary">Secretary</option>
                                <option value="data and research head">Data and Research Head</option>
                                <option value="events and activities head">Events and Activities Head</option>
                                <option value="external relations head">External Relations Head</option>
                                <option value="human resources head">Human Resources Head</option>
                                <option value="marketing head">Marketing Head</option>
                                <option value="data and research officer">Data and Research Officer</option>
                                <option value="events and activities officer">Events and Activities Officer</option>
                                <option value="external relations officer">External Relations Officer</option>
                                <option value="human resources officer">Human Resources Officer</option>
                                <option value="marketing officer">Marketing Officer</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="image" className="image-label">
                                Profile Photo
                            </label>
                            <input
                                type="file"
                                id="image"
                                name="image"
                                onChange={handleImageChange}
                                className="form-input"
                                accept="image/jpeg,image/jpg,image/png,image/gif"
                                disabled={loading}
                            />
                            <small className="form-help">
                                Optional. If no photo is uploaded, a default DSS photo will be shown.
                                <br />
                                Accepted formats: JPG, PNG, GIF (Max 5MB)
                            </small>
                            {imagePreview && (
                                <div className="image-preview">
                                    <img 
                                        src={imagePreview} 
                                        alt="Preview" 
                                        style={{ 
                                            maxWidth: '200px', 
                                            maxHeight: '200px', 
                                            marginTop: '10px',
                                            borderRadius: '5px'
                                        }} 
                                    />
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="add-user-button"
                            disabled={loading}
                        >
                            {loading ? "Adding..." : "Add User"}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default AddUsers;