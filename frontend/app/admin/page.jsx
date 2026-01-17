"use client";

import React from "react";
import "../../src/styles/admin-css/admin.css";

function Admin() {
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
                    <button>Go to Dashboard</button>
                </div>

            </div>
        </>
    );
}

export default Admin;
