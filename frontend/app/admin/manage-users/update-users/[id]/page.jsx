"use client";

import React, {useState, useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import "../../../../../src/styles/admin-css/update-users.css";

function UpdateUser(){
    const params = useParams();
    const id = params.id;
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: "",
        role: ""
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Fetch user data when component mounts
    useEffect(() => {
        if (id) {
            fetchUserData();
        }
    }, [id]);

    const fetchUserData = async () => {
        try {
            setFetching(true);
            const response = await fetch(`http://localhost:5000/api/users/${id}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    setMessage({ type: "error", text: "User not found" });
                } else {
                    throw new Error('Failed to fetch user data');
                }
                return;
            }

            const userData = await response.json();
            
            // Convert role to proper case for display in dropdown
            const formattedRole = userData.role
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');

            setFormData({
                email: userData.email,
                role: formattedRole
            });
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.email.trim()) {
            setMessage({ type: "error", text: "Email is required" });
            return;
        }
        
        if (!formData.role) {
            setMessage({ type: "error", text: "Please select a role" });
            return;
        }

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email) || !formData.email.endsWith("@dlsu.edu.ph")) {
            setMessage({ type: "error", text: "Please enter a valid DLSU email address" });
            return;
        }

        try {
            setLoading(true);
            setMessage({ type: "", text: "" });

            const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email.toLowerCase().trim(),
                    role: formData.role.toLowerCase().trim()
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ 
                    type: "success", 
                    text: "User updated successfully! Redirecting..." 
                });
                
                // Redirect back to manage users after 2 seconds
                setTimeout(() => {
                    router.push('/admin/manage-users');
                }, 2000);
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
        }
    };

    return (
        <>  
            <div className="container-update-users">
                <div className="header">
                    <h1 className="update-users-title">UPDATE USER</h1>
                    <a href="/admin/manage-users"><button className="back-button">Back</button></a>
                </div>

                <div className="body">
                    {fetching ? (
                        <div className="loading">Loading user data...</div>
                    ) : (
                        <form onSubmit={handleSubmit} className="update-user-form">
                            {message.text && (
                                <div className={`message ${message.type}`}>
                                    {message.text}
                                </div>
                            )}
                            
                            <div className="form-group">
                                <label htmlFor="email" className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter email address"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="role" className="form-label">Role</label>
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
                                    <option value="Data and Research Head">Data and Research Head</option>
                                    <option value="Data and Research Officer">Data and Research Officer</option>
                                    <option value="Vice President">Vice President</option>
                                    <option value="President">President</option>
                                    <option value="Secretary">Secretary</option>
                                </select>
                                <p style={{marginTop: "10px"}}>Original Role: <strong>{formData.role}</strong></p>
                            </div>
                            
                            <button 
                                type="submit" 
                                className="update-user-button"
                                disabled={loading}
                            >
                                {loading ? "Updating..." : "Update User"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default UpdateUser;