"use client";

import React, { useMemo, useRef, useEffect } from "react";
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
            return (names[0][0] + names[names.length - 1][0]).toUpperCase();
        }
        return user.fullName[0].toUpperCase();
    }
    return user.email?.[0]?.toUpperCase() || "?";
};

/* ================= ANIMATED CARD ================= */

// Wraps each card in an observer so they cascade as they enter the viewport
function AnimatedCard({ children, className, delay = 0 }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setTimeout(() => el.classList.add("animate"), delay);
                    observer.unobserve(el);
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [delay]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}

/* ================= ANIMATED SECTION HEADING ================= */

function AnimatedHeading({ tag: Tag = "h2", className, children }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add("animate");
                    observer.unobserve(el);
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return <Tag ref={ref} className={className}>{children}</Tag>;
}

/* ================= ANIMATED ASSOC NAME ================= */

function AnimatedAssocName({ children, className, delay = 0 }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setTimeout(() => el.classList.add("animate"), delay);
                    observer.unobserve(el);
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [delay]);

    return <p ref={ref} className={className}>{children}</p>;
}

/* ================= MAIN COMPONENT ================= */

function OfficersClient({ users = [] }) {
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

    return (
        <div className="container-officers">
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

            {/* Header animates on load via CSS (no observer needed) */}
            <div className="officers-header">
                <h1>
                    <span>DSS</span> OFFICERS
                </h1>
                <p>
                    Meet the the officers behind the DLSU Data Science Society
                    (DSS), dedicated student leaders who drive innovation
                    through collaboration, research initiatives, technical
                    workshops, and community engagement. They organize impactful
                    events, foster professional growth, and cultivate analytical
                    excellence among aspiring data scientists across campus.
                    Through mentorship, strategic partnerships, and hands-on
                    projects, they empower members to transform data into
                    meaningful insights that create lasting value for society.
                </p>
            </div>

            {/* Core Executive Board */}
            {grouped.executive.length > 0 && (
                <div className="core-exec-cards">
                    <AnimatedHeading tag="h2" className="core-exec-title">
                        Core Executive Board
                    </AnimatedHeading>

                    <div className="officer-cards">
                        {grouped.executive.map((officer, i) => (
                            <AnimatedCard
                                key={officer._id}
                                className="card-section"
                                delay={i * 80}
                            >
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
                                            <span>{getInitials(officer)}</span>
                                        </div>
                                    )}
                                </div>
                                <h3 className="officer-name">{getDisplayName(officer)}</h3>
                                <p className="officer-position">{capitalizeWords(officer.role)}</p>
                                <p className="officer-quote">DSS Core Executive Board Member</p>
                            </AnimatedCard>
                        ))}
                    </div>
                </div>
            )}

            {/* Committees */}
            {COMMITTEES.map((committee) => {
                const data = grouped.committees[committee];
                if (data.heads.length === 0 && data.associates.length === 0) return null;

                return (
                    <div key={committee} className="committee-section">
                        <AnimatedHeading
                            tag="h2"
                            className={`${committee.replace(/\s+/g, "-")}-title`}
                        >
                            {capitalizeWords(committee)} <span>Committee</span>
                        </AnimatedHeading>

                        {data.heads.length > 0 && (
                            <div className="committee-cards">
                                {data.heads.map((head, i) => (
                                    <AnimatedCard
                                        key={head._id}
                                        className="card-section"
                                        delay={i * 80}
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
                                                    <span>{getInitials(head)}</span>
                                                </div>
                                            )}
                                        </div>
                                        <h3 className="officer-name">{getDisplayName(head)}</h3>
                                        <p className="officer-role">{capitalizeWords(head.role)}</p>
                                    </AnimatedCard>
                                ))}
                            </div>
                        )}

                        {data.associates.length > 0 && (
                            <div className="associates-section">
                                <AnimatedHeading tag="h3" className="assocs">
                                    Associates
                                </AnimatedHeading>
                                <div className="assocs-list">
                                    {data.associates.map((assoc, i) => (
                                        <AnimatedAssocName
                                            key={assoc._id}
                                            className="assoc-name"
                                            delay={i * 40}
                                        >
                                            {getDisplayName(assoc)}
                                        </AnimatedAssocName>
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

export default OfficersClient;