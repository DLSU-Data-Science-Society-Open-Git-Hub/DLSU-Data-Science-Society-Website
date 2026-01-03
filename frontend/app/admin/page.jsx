"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/admin-css/admin.css"

function Admin(){
    return (
        <>
            <div className="container-admin">
                <div className="header">
                    <div className="admin-title">
                        <span className="admin-title1">ADMIN </span>
                        <span className="admin-title2">PAGE </span>
                    </div>

                    <div className="management-section-container">
                        <h2 className="management-section-label">Management Section</h2>
                        <a href="admin/manage-users"><button className="manage-users-button">Manage Users</button></a>
                        <a href="admin/manage-events"><button className="manage-events-button">Manage Events</button></a>
                        <a href="admin/manage-publications"><button className="manage-publications-button">Manage Publications</button></a>
                    </div>

                    <div className="monitoring-section-container">
                        <h2 className="management-section-label">Monitoring Section</h2>
                        <a href="admin/view-messages"><button className="view-messages-button">View Messages</button></a>
                        <a href="admin/view-service-requests"><button className="view-service-requests-button">View Service Requests</button></a>
                    </div>

                    <div className="dashboard-section-container">
                        <h2 className="management-section-label">Our Dashboard</h2>
                        <a href="/"><button className="data-dashboard-button">Link to our Data Dashboard</button></a>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Admin;