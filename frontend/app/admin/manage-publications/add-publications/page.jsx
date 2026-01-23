"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import "../../../../src/styles/admin-css/add-publications.css";

function AddPubs() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        postedBy: "",
        title: "",
        postedAt: "",
        description: "",
        link: ""
    });
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [preview, setPreview] = useState(null);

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
            
            // Create preview URL
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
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

        // Validate URL format
        try {
            new URL(formData.link);
        } catch (_) {
            setMessage({ type: "error", text: "Please enter a valid URL" });
            return;
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        if (!allowedTypes.includes(imageFile.type)) {
            setMessage({ type: "error", text: "Only JPEG, PNG, and GIF images are allowed" });
            return;
        }

        // Check file size (5MB limit)
        if (imageFile.size > 5 * 1024 * 1024) {
            setMessage({ type: "error", text: "Image size should be less than 5MB" });
            return;
        }

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            // Create FormData for file upload
            const formDataToSend = new FormData();
            formDataToSend.append('postedBy', formData.postedBy.trim());
            formDataToSend.append('title', formData.title.trim());
            formDataToSend.append('postedAt', formData.postedAt || new Date().toISOString().split('T')[0]);
            formDataToSend.append('description', formData.description.trim());
            formDataToSend.append('link', formData.link.trim());
            formDataToSend.append('image', imageFile);

            const response = await fetch('http://localhost:5000/api/pubs', {
                method: 'POST',
                body: formDataToSend,
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ 
                    type: "success", 
                    text: "Publication added successfully!" 
                });
                // Reset form
                setFormData({
                    postedBy: "",
                    title: "",
                    postedAt: "",
                    description: "",
                    link: ""
                });
                setImageFile(null);
                setPreview(null);
                // Clear file input
                document.getElementById('image').value = '';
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

    return (
        <>  
            <div className="container-add-pubs">
                <div className="header">
                    <h1 className="add-pubs-title">ADD PUBLICATION</h1>
                    <a href="/admin/manage-publications">
                        <button className="back-button">Back</button>
                    </a>
                </div>

                <div className="body">
                    <form onSubmit={handleSubmit} className="add-pub-form" encType="multipart/form-data">
                        {message.text && (
                            <div className={`message ${message.type}`}>
                                {message.text}
                            </div>
                        )}
                        
                        <div className="form-group">
                            <label htmlFor="image" className="form-label">Publication Image</label>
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
                            <small className="form-help">
                                Accepted formats: JPG, PNG, GIF (Max 5MB)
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
                                </div>
                            )}
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="postedBy" className="form-label">Posted By</label>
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
                            />
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="title" className="form-label">Title</label>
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
                            />
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="postedAt" className="form-label">Date Posted (Optional)</label>
                            <input
                                type="date"
                                id="postedAt"
                                name="postedAt"
                                value={formData.postedAt}
                                onChange={handleChange}
                                className="form-input"
                                disabled={loading}
                            />
                            <small className="form-help">Leave blank to use current date</small>
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="description" className="form-label">Description</label>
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
                            className="add-pub-button"
                            disabled={loading}
                        >
                            {loading ? "Adding..." : "Add Publication"}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default AddPubs;