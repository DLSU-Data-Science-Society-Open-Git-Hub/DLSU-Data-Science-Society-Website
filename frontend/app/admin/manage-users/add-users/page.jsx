"use client";

import React, {useState, useEffect} from "react";
import "../../../../src/styles/admin-css/add-users.css"

function AddUsers(){
    const [formData, setFormData] = useState({
        email: "",
        role: ""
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

            const response = await fetch('http://localhost:5000/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email.trim(),
                    role: formData.role.trim()
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ 
                    type: "success", 
                    text: "User added successfully!" 
                });
                // Reset form
                setFormData({
                    email: "",
                    role: ""
                });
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

    return (
        <>  
            <div className="container-add-users">
                <div className="header">
                    <h1 className="add-users-title">ADD USERS</h1>
                    <a href="/admin/manage-users"><button className="back-button">Back</button></a>
                </div>

                <div className="body">
                    <form onSubmit={handleSubmit} className="add-user-form">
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
    )
}

export default AddUsers;