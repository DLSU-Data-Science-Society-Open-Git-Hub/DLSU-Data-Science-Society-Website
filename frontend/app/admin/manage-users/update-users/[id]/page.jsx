"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/update-users.css";

let previousRole = "None";
function UpdateUser(){
    const router = useRouter();
    const params = useParams();
    const id = params.id;
    
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [formData, setFormData] = useState({
        email: "",
        fullName: "",
        role: "",
        image: null,
        currentImage: null
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/me', {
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

    // Fetch user data when component mounts and id is available
    useEffect(() => {
        if (id && isAuthenticated) {
            fetchUserData();
        }
    }, [id, isAuthenticated]);

    const fetchUserData = async () => {
        try {
            setFetching(true);
            const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                credentials: 'include',
            });
            
            if (!response.ok) {
                if (response.status === 404) {
                    setMessage({ type: "error", text: "User not found" });
                } else if (response.status === 401) {
                    setMessage({ type: "error", text: "Authentication required" });
                } else if (response.status === 403) {
                    setMessage({ type: "error", text: "You don't have permission to view this user" });
                } else {
                    throw new Error('Failed to fetch user data');
                }
                return;
            }

            const userData = await response.json();
            
            // Role is already in lowercase from the API, but we need to format it for display
            const formattedRole = userData.role
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');

            setFormData({
                email: userData.email,
                fullName: userData.fullName || "",
                role: formattedRole,
                image: null,
                currentImage: userData.image || null
            });
            previousRole = formattedRole;

            if (userData.image) {
                setImagePreview(userData.image);
            }

            setMessage({ type: "", text: "" });
        } catch (error) {
            console.error("Error fetching user data:", error);
            setMessage({ 
                type: "error", 
                text: "Failed to load user data. Please try again." 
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

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file type
            if (!file.type.startsWith('image/')) {
                setMessage({ type: "error", text: "Please upload an image file" });
                return;
            }
            
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setMessage({ type: "error", text: "Image size should be less than 5MB" });
                return;
            }

            setFormData({
                ...formData,
                image: file
            });

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
            
            // Clear any previous error messages
            setMessage({ type: "", text: "" });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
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

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setMessage({ type: "error", text: "Please enter a valid email address" });
            return;
        }

        if (!formData.email.toLowerCase().endsWith("@dlsu.edu.ph")) {
            setMessage({ type: "error", text: "Please enter a valid DLSU email address" });
            return;
        }

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            // Create FormData for file upload
            const formDataToSend = new FormData();
            formDataToSend.append('email', formData.email.toLowerCase().trim());
            formDataToSend.append('fullName', formData.fullName.trim());
            formDataToSend.append('role', formData.role.toLowerCase().trim());
            
            // Append image only if a new one is selected
            if (formData.image) {
                formDataToSend.append('image', formData.image);
            }

            const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                method: 'PUT',
                credentials: 'include',
                body: formDataToSend,
            });

            const data = await response.json();

            if (response.ok) {
                // Update current image to the new one if image was uploaded
                if (data.user && data.user.image) {
                    setFormData(prev => ({
                        ...prev,
                        currentImage: data.user.image,
                        image: null
                    }));
                    setImagePreview(data.user.image);
                } else {
                    setFormData(prev => ({
                        ...prev,
                        image: null
                    }));
                }
                
                setMessage({ 
                    type: "success", 
                    text: "User updated successfully!" 
                });
                
                // Reset file input
                document.getElementById('image').value = '';
            } else {
                setMessage({ 
                    type: "error", 
                    text: data.message || "Failed to update user" 
                });
            }
        } catch (error) {
            console.error("Error updating user:", error);
            setMessage({ 
                type: "error", 
                text: "Network error. Please try again." 
            });
        } finally {
            setLoading(false);
            setUploadingImage(false);
        }
    };

    const handleRemoveImage = async () => {
        if (window.confirm('Are you sure you want to remove this image?')) {
            try {
                setLoading(true);
                
                const response = await fetch(`http://localhost:5000/api/users/${id}/image`, {
                    method: 'DELETE',
                    credentials: 'include',
                });

                const data = await response.json();

                if (response.ok) {
                    setMessage({ 
                        type: "success", 
                        text: "Image removed successfully!" 
                    });
                    setFormData(prev => ({
                        ...prev,
                        currentImage: null,
                        image: null
                    }));
                    setImagePreview(null);
                    document.getElementById('image').value = '';
                } else {
                    setMessage({ 
                        type: "error", 
                        text: data.message || "Failed to remove image" 
                    });
                }
            } catch (error) {
                console.error("Error removing image:", error);
                setMessage({ 
                    type: "error", 
                    text: "Network error. Please try again." 
                });
            } finally {
                setLoading(false);
            }
        }
    };

    // Check if selected role requires image
    const requiresImage = formData.role && [
        'president',
        'vice president',
        'secretary',
        'data and research head',
        'events and activities head',
        'external relations head',
        'human resources head',
        'marketing head'
    ].includes(formData.role.toLowerCase());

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

    // Check if user has permission to update users
    const allowedRoles = ['president', 'vice president', 'secretary', 'data and research head'];
    if (!allowedRoles.includes(userRole)) {
        return (
            <div className="container-update-users">
                <div className="header">
                    <h1 className="update-users-title">ACCESS DENIED</h1>
                    <a href="/admin/manage-users"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <div className="message error">
                        You do not have permission to update users.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>  
            <div className="container-update-users">
                <div className="header">
                    <h1 className="update-users-title">UPDATE USER</h1>
                    <a href="/admin/manage-users"><button className="back-button">Back</button></a>
                </div>

                <div className="body">
                    {fetching ? (
                        <div style={{
                            height: "100vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}>
                            <p>Loading user...</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="update-user-form" encType="multipart/form-data">
                            {message.text && (
                                <div className={`message ${message.type}`}>
                                    {message.text}
                                </div>
                            )}
                            
                            <div className="form-group">
                                <label htmlFor="fullName" className="form-label">Full Name <span className="required">*</span></label>
                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter full name"
                                    required
                                    disabled={loading || uploadingImage}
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
                                    disabled={loading || uploadingImage}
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
                                    disabled={loading || uploadingImage}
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
                                <small>Previous Role: <strong>{previousRole}</strong></small>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Current Photo</label>
                                {formData.currentImage ? (
                                    <div className="current-image">
                                        <img
                                            src={formData.currentImage}
                                            alt="Current user"
                                            style={{
                                                maxWidth: '200px',
                                                maxHeight: '200px',
                                                borderRadius: '5px',
                                                marginBottom: '10px'
                                            }}
                                        />
                                        {!formData.image && (
                                            <button 
                                                type="button" 
                                                className="remove-image-btn"
                                                onClick={handleRemoveImage}
                                                disabled={loading || uploadingImage}
                                                style={{ display: 'block', marginTop: '5px', marginBottom: '30px', backgroundColor: '#133020', color: 'white', padding: '10px', border: 'none', borderRadius: '20px', width: '150px', fontWeight: 'bold', cursor: 'pointer'}}
                                            >
                                                Remove Image
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <p className="no-image-text" style={{marginBottom: '30px'}}>No current photo</p>
                                )}

                                <label htmlFor="image" className="image-label">
                                    New Photo {requiresImage && <span className="required-star">*</span>}
                                </label>
                                <input
                                    type="file"
                                    id="image"
                                    name="image"
                                    onChange={handleImageChange}
                                    className="form-input"
                                    accept="image/*"
                                    disabled={loading || uploadingImage}
                                />
                                
                                <small className="form-help">
                                    Photo is required for Executive Board members (Heads, President, VP, Secretary).
                                    <br />
                                    Accepted formats: JPG, PNG, GIF (Max 5MB)
                                </small>
                                
                                {imagePreview && formData.image && (
                                    <div className="image-preview" style={{marginTop: '30px'}}>
                                        <label className="form-label">New Photo Preview</label>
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
                                        <small className="form-help" style={{ display: 'block', marginTop: '5px' }}>
                                            This will replace the current photo
                                        </small>
                                    </div>
                                )}
                                
                                {uploadingImage && (
                                    <p className="uploading-text">Uploading image...</p>
                                )}
                            </div>                   
                            
                            <button 
                                type="submit" 
                                className="update-user-button"
                                disabled={loading || uploadingImage}
                            >
                                {uploadingImage ? "Uploading Image..." : loading ? "Updating..." : "Update User"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default UpdateUser;