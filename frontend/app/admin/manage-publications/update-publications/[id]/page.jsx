"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/update-publications.css";

function UpdatePubs() {
    const params = useParams();
    const id = params.id;
    const router = useRouter();
    const [formData, setFormData] = useState({
        image: "",
        postedBy: "",
        title: "",
        postedAt: "",
        description: "",
        link: ""
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Fetch publication data when component mounts
    useEffect(() => {
        if (id) {
            fetchPubData();
        }
    }, [id]);

    const fetchPubData = async () => {
        try {
            setFetching(true);
            const response = await fetch(`http://localhost:5000/api/pubs/${id}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    setMessage({ type: "error", text: "Publication not found" });
                } else {
                    throw new Error('Failed to fetch publication data');
                }
                return;
            }

            const pubData = await response.json();
            
            // Format date for input field
            const formattedDate = new Date(pubData.postedAt).toISOString().split('T')[0];
            
            setFormData({
                image: pubData.image || "",
                postedBy: pubData.postedBy || "",
                title: pubData.title || "",
                postedAt: formattedDate,
                description: pubData.description || "",
                link: pubData.link || ""
            });
            setMessage({ type: "", text: "" });
        } catch (error) {
            console.error("Error fetching publication data:", error);
            setMessage({ 
                type: "error", 
                text: "Failed to load publication data. Please try again." 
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
        if (!formData.image.trim()) {
            setMessage({ type: "error", text: "Image URL is required" });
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

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            const response = await fetch(`http://localhost:5000/api/pubs/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: formData.image.trim(),
                    postedBy: formData.postedBy.trim(),
                    title: formData.title.trim(),
                    postedAt: formData.postedAt,
                    description: formData.description.trim(),
                    link: formData.link.trim()
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ 
                    type: "success", 
                    text: "Publication updated successfully! Redirecting..." 
                });
                
                // Redirect back to manage publications after 2 seconds
                setTimeout(() => {
                    router.push('/admin/manage-publications');
                }, 2000);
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
                        <div className="loading">Loading publication data...</div>
                    ) : (
                        <form onSubmit={handleSubmit} className="update-pub-form">
                            {message.text && (
                                <div className={`message ${message.type}`}>
                                    {message.text}
                                </div>
                            )}
                            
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
                                <small className="form-help">Enter the path or URL to the publication image</small>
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
                                <label htmlFor="postedAt" className="form-label">Date Posted</label>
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