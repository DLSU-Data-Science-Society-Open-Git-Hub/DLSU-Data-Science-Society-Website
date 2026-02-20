"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../../../src/styles/admin-css/manage-publications.css";

function ManagePubs() {
    const router = useRouter();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    const [pubs, setPubs] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            fetchPubs();
        }
    }, [isAuthenticated]);

    const checkAuth = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/auth/me", {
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
            await fetch("http://localhost:5000/logout", {
                method: "POST",
                credentials: "include",
            });
            router.push("/");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const fetchPubs = async () => {
        try {
            setLoading(true);
            const response = await fetch("http://localhost:5000/api/pubs");

            if (!response.ok) {
                throw new Error("Failed to fetch publications");
            }

            const data = await response.json();
            setPubs(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Error fetching publications:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (pubId) => {
        if (window.confirm("Are you sure you want to delete this publication?")) {
            try {
                const response = await fetch(`http://localhost:5000/api/pubs/${pubId}`, { 
                    method: "DELETE",
                    credentials: 'include'
                });

                if (response.ok) {
                    setPubs((prev) => prev.filter((pub) => pub._id !== pubId));
                    alert("Publication deleted successfully");
                } else {
                    throw new Error("Failed to delete publication");
                }
            } catch (err) {
                console.error("Error deleting publication:", err);
                alert("Error deleting publication");
            }
        }
    };

    const handleUpdate = (pubId) => {
        router.push(`/admin/manage-publications/update-publications/${pubId}`);
    };

    const handleAddPub = () => {
        router.push("/admin/manage-publications/add-publications");
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    if (loading) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading publications...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="container-manage-pubs">
            <div className="header">
                <h1 className="manage-pubs-title">MANAGE PUBLICATIONS</h1>
                <button
                    className="back-button"
                    onClick={() => router.push("/admin")}
                >
                    Back
                </button>
            </div>

            <div className="body">
                <button
                    className="add-pubs-button"
                    onClick={handleAddPub}
                >
                    Add Publications
                </button>

                {loading && (
                    <div className="loading">Loading publications...</div>
                )}

                {error && (
                    <div className="error-message">Error: {error}</div>
                )}

                <div className="pubs-table-container">
                    {!loading && !error && pubs.length === 0 ? (
                        <div className="no-pubs">
                            No publications found.
                        </div>
                    ) : (
                        <table className="pubs-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Posted By</th>
                                    <th>Date Posted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pubs.map((pub) => (
                                    <tr key={pub._id} className="pub-row">
                                        <td>{pub.title}</td>
                                        <td>{pub.postedBy}</td>
                                        <td>{formatDate(pub.postedAt)}</td>
                                        <td className="actions-cell">
                                            <button
                                                className="update-pubs-button"
                                                onClick={() =>
                                                    handleUpdate(pub._id)
                                                }
                                            >
                                                Update
                                            </button>
                                            <button
                                                className="delete-pubs-button"
                                                onClick={() =>
                                                    handleDelete(pub._id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ManagePubs;
