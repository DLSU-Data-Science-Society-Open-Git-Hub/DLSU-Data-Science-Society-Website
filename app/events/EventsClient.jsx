"use client";

import React, { useState, useMemo, useEffect } from "react";
import "../../src/styles/our-work.css";

const EVENTS_PER_PAGE = 6;

const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
};

const paginate = (data, currentPage, perPage) => {
    const totalPages = Math.ceil(data.length / perPage);
    const start = (currentPage - 1) * perPage;
    const end = start + perPage;
    return {
        totalPages,
        sliced: data.slice(start, end)
    };
};

function EventsClient({ eventsData = [] }) {
    const [currentPage, setCurrentPage] = useState(1);

    const pagination = useMemo(
        () => paginate(eventsData, currentPage, EVENTS_PER_PAGE),
        [eventsData, currentPage]
    );

    // Scroll-reveal animation. Re-runs whenever the visible cards change.
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("animate");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
        );

        document
            .querySelectorAll(".event-card, .pagination-container")
            .forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [pagination.sliced]);

    return (
        <>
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
            <div id="container-our-events"></div>

            <div className="container-our-work">
                <div className="container-our-events">
                    <div className="our-events-title">
                        <span className="our-events-title1">OUR </span>
                        <span className="our-events-title2">EVENTS</span>
                    </div>

                    {eventsData.length === 0 ? (
                        <p style={{ textAlign: "center", color: "#666", padding: "40px" }}>
                            No events available at the moment. Check back soon!
                        </p>
                    ) : (
                        <div className="container-events">
                            {pagination.sliced.map((event) => (
                                <div key={event._id || event.title} className="event-card">
                                    <div className="event-image-placeholder">
                                        <img src={event.image} alt={event.title} />
                                    </div>
                                    <div className="event-content">
                                        <h3 className="event-title">{event.title}</h3>
                                        <div className="event-meta">
                                            <p className="event-date">{formatDate(event.date)}</p>
                                        </div>
                                        <p className="event-description">{event.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {eventsData.length > EVENTS_PER_PAGE && (
                        <div className="pagination-container">
                            <a href="#container-our-events">
                                <button
                                    className="pagination-button"
                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                    disabled={currentPage === 1}
                                >
                                    &lt;
                                </button>
                            </a>

                            <span className="pagination-page">{currentPage}</span>

                            <a href="#container-our-events">
                                <button
                                    className="pagination-button"
                                    onClick={() =>
                                        setCurrentPage((p) => Math.min(p + 1, pagination.totalPages))
                                    }
                                    disabled={currentPage === pagination.totalPages}
                                >
                                    &gt;
                                </button>
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default EventsClient;