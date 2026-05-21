"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "../../src/styles/admin-css/admin.css";

function Admin() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [userEmail, setUserEmail] = useState(null); // Added missing state

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'include', // Important: This sends cookies
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);
                setUserEmail(data.user.email); // Set the email
            } else {
                // Not authenticated, redirect to home page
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

    if (loading) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading admin page...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null; // Router will redirect, but just in case
    }

    return (
        <>
            <div className="container-admin">
                <h1 className="admin-title">
                    <span className="admin-title1">ADMIN</span>{" "}
                    <span className="admin-title2">PANEL</span>
                </h1>

                <div className="management-section-container">
                    <h2 className="management-section-label">Management Section</h2>
                    <a href="admin/manage-users"><button>User Management</button></a>
                    <a href="admin/manage-events"><button>Events Management</button></a>
                    <a href="admin/manage-publications"><button>Publications Management</button></a>
                </div>

                <div className="monitoring-section-container">
                    <h2 className="management-section-label">Monitoring Section</h2>
                    <a href="admin/view-messages"><button>Message Monitoring</button></a>
                    <a href="admin/view-service-requests"><button>Request Monitoring</button></a>
                </div>

                <div className="dashboard-section-container">
                    <h2 className="management-section-label">Go to Dashboard</h2>
                    <a href="https://dlsu-dss-dashboard.onrender.com/" target="_blank"><button>Go to Dashboard</button></a>
                </div>
            </div>
        </>
    );
}

export default Admin;