"use client";

import React, { useState, useEffect, useMemo } from "react";
import "../../src/styles/officers.css";

/* ================= CONSTANTS ================= */

const COMMITTEES = [
    "data and research",
    "events and activities",
    "external relations",
    "marketing",
    "human resources"
];

const EXEC_ROLES = ["president", "vice president", "secretary"];

/* ================= HELPERS ================= */

const normalize = (str) => str?.trim().toLowerCase();

const capitalizeWords = (str) =>
    str
        ?.split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

const formatNameFromEmail = (email) => {
    if (!email) return "Unknown";
    return email
        .split("@")[0]
        .split(".")
        .map((name) => capitalizeWords(name))
        .join(" ");
};

const getDisplayName = (user) => {
    if (user.fullName && user.fullName.trim() !== "") {
        return user.fullName;
    }
    return formatNameFromEmail(user.email);
};

const getInitials = (user) => {
    if (user.fullName && user.fullName.trim() !== "") {
        const names = user.fullName.split(" ");
        if (names.length >= 2) {
            return (
                names[0][0] +
                names[names.length - 1][0]
            ).toUpperCase();
        }
        return user.fullName[0].toUpperCase();
    }
    return user.email?.[0]?.toUpperCase() || "?";
};

function Officers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    "http://localhost:5000/api/users"
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch users");
                }

                const data = await response.json();
                setUsers(data);
                setError(null);
            } catch (err) {
                console.error("Error fetching users:", err);
                setError("Failed to load officers data");
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const grouped = useMemo(() => {
        const result = {
            executive: [],
            committees: {}
        };

        COMMITTEES.forEach((committee) => {
            result.committees[committee] = {
                heads: [],
                associates: []
            };
        });

        users.forEach((user) => {
            const role = normalize(user.role);

            if (EXEC_ROLES.includes(role)) {
                result.executive.push(user);
                return;
            }

            COMMITTEES.forEach((committee) => {
                if (role === `${committee} head`) {
                    result.committees[committee].heads.push(user);
                }

                if (role === `${committee} officer`) {
                    result.committees[committee].associates.push(user);
                }
            });
        });

        return result;
    }, [users]);

    if (loading) { 
        return ( 
            <div style={{ 
                height: "100vh", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center" 
            }}> 
            <p>Loading officers...</p> </div> 
        ); 
    }

    if (error) {
        return (
            <div className="container-officers">
                <div className="error-container">
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    /* ===== RENDER ===== */

    return (
        <div className="container-officers">
            {/* Add the animated cube background here - exactly like in home page */}
            <div className="container-fluid">
                <div className="background">
                    <div className="cube"></div>
                    <div className="cube"></div>
                    <div className="cube"></div>
                    <div className="cube"></div>
                    <div className="cube"></div>
                    <div className="cube"></div>
                </div>
            </div>

            {/* Rest of your content - stays the same */}
            <div className="officers-header">
                <h1>
                    <span>DSS</span> OFFICERS
                </h1>
                <p>
                    Meet the the officers behind the DLSU Data Science Society (DSS), dedicated student leaders who drive innovation through collaboration, research initiatives, technical workshops, and community engagement. They organize impactful events, foster professional growth, and cultivate analytical excellence among aspiring data scientists across campus. Through mentorship, strategic partnerships, and hands-on projects, they empower members to transform data into meaningful insights that create lasting value for society.
                </p>
            </div>

            {/* Core Executive Board */}
            {grouped.executive.length > 0 && (
                <div className="core-exec-cards">
                    <h2 className="core-exec-title">
                        Core Executive Board
                    </h2>

                    <div className="officer-cards">
                        {grouped.executive.map((officer) => (
                            <div key={officer._id} className="card-section">
                                <div className="officer-image">
                                    {officer.image ? (
                                        <img
                                            src={officer.image}
                                            alt={getDisplayName(officer)}
                                            onError={(e) => {
                                                e.target.src =
                                                    "https://res.cloudinary.com/diiodpdtz/image/upload/v1769155856/placeholder-image.jpg";
                                            }}
                                        />
                                    ) : (
                                        <div className="placeholder-image">
                                            <span>
                                                {getInitials(officer)}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <h3 className="officer-name">
                                    {getDisplayName(officer)}
                                </h3>

                                <p className="officer-position">
                                    {capitalizeWords(officer.role)}
                                </p>

                                <p className="officer-quote">
                                    DSS Core Executive Board Member
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Committees */}
            {COMMITTEES.map((committee) => {
                const data = grouped.committees[committee];

                if (
                    data.heads.length === 0 &&
                    data.associates.length === 0
                )
                    return null;

                return (
                    <div key={committee} className="committee-section">
                        <h2
                            className={`${committee.replace(
                                /\s+/g,
                                "-"
                            )}-title`}
                        >
                            {capitalizeWords(committee)}{" "}
                            <span>Committee</span>
                        </h2>

                        {/* Heads */}
                        {data.heads.length > 0 && (
                            <div className="committee-cards">
                                {data.heads.map((head) => (
                                    <div
                                        key={head._id}
                                        className="card-section"
                                    >
                                        <div className="officer-image">
                                            {head.image ? (
                                                <img
                                                    src={head.image}
                                                    alt={getDisplayName(head)}
                                                    onError={(e) => {
                                                        e.target.src =
                                                            "https://res.cloudinary.com/diiodpdtz/image/upload/v1769155856/placeholder-image.jpg";
                                                    }}
                                                />
                                            ) : (
                                                <div className="placeholder-image">
                                                    <span>
                                                        {getInitials(head)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <h3 className="officer-name">
                                            {getDisplayName(head)}
                                        </h3>

                                        <p className="officer-role">
                                            {capitalizeWords(head.role)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Associates */}
                        {data.associates.length > 0 && (
                            <div className="associates-section">
                                <h3 className="assocs">Associates</h3>
                                <div className="assocs-list">
                                    {data.associates.map((assoc) => (
                                        <p
                                            key={assoc._id}
                                            className="assoc-name"
                                        >
                                            {getDisplayName(assoc)}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        )}

                        <hr className="committee-divider" />
                    </div>
                );
            })}
        </div>
    );
}

export default Officers;