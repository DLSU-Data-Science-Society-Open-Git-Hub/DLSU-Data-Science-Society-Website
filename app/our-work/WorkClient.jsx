"use client";

import React, { useState, useMemo } from "react";
import "../../src/styles/our-work.css";

const EVENTS_PER_PAGE = 6;
const PUBLICATIONS_PER_PAGE = 6;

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

function WorkClient({ eventsData = [], publicationsData = [] }) {
    const [currentEventsPage, setCurrentEventsPage] = useState(1);
    const [currentPublicationsPage, setCurrentPublicationsPage] = useState(1);

    const eventsPagination = useMemo(
        () => paginate(eventsData, currentEventsPage, EVENTS_PER_PAGE),
        [eventsData, currentEventsPage]
    );

    const publicationsPagination = useMemo(
        () => paginate(publicationsData, currentPublicationsPage, PUBLICATIONS_PER_PAGE),
        [publicationsData, currentPublicationsPage]
    );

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

                    <div className="container-events">
                        {eventsPagination.sliced.map((event) => (
                            <div key={event._id || event.title} className="event-card">
                                <div className="event-image-placeholder">
                                    <img src={event.image} alt={event.title} />
                                </div>
                                <div className="event-content">
                                    <h3 className="event-title">{event.title}</h3>
                                    <div className="event-meta">
                                        <p className="event-date">
                                            {formatDate(event.date)}
                                        </p>
                                    </div>
                                    <p className="event-description">
                                        {event.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {eventsData.length > EVENTS_PER_PAGE && (
                        <div className="pagination-container">
                            <a href="#container-our-events">
                                <button
                                    className="pagination-button"
                                    onClick={() =>
                                        setCurrentEventsPage((p) => Math.max(p - 1, 1))
                                    }
                                    disabled={currentEventsPage === 1}
                                >
                                    &lt;
                                </button>
                            </a>

                            <span className="pagination-page">
                                {currentEventsPage}
                            </span>

                            <a href="#container-our-events">
                                <button
                                    className="pagination-button"
                                    onClick={() =>
                                        setCurrentEventsPage((p) =>
                                            Math.min(p + 1, eventsPagination.totalPages)
                                        )
                                    }
                                    disabled={
                                        currentEventsPage === eventsPagination.totalPages
                                    }
                                >
                                    &gt;
                                </button>
                            </a>
                        </div>
                    )}
                </div>

                <div
                    className="section-divider"
                    id="container-our-publications"
                ></div>

                <div className="container-our-publications">
                    <div className="our-publications-title">
                        <span className="our-publications-title1">OUR </span>
                        <span className="our-publications-title2">
                            PUBLICATIONS
                        </span>
                    </div>

                    <div className="container-publications">
                        {publicationsPagination.sliced.map((pub) => (
                            <div key={pub._id || pub.title} className="publication-card">
                                <div className="publication-image-placeholder">
                                    <img src={pub.image} alt={pub.title} />
                                </div>
                                <div className="publication-content">
                                    <h3 className="publication-title">
                                        {pub.title}
                                    </h3>
                                    <div className="publication-meta">
                                        <p className="publication-date">
                                            {formatDate(pub.postedAt)}
                                        </p>
                                        <p className="publication-author">
                                            Posted by: {pub.postedBy}
                                        </p>
                                    </div>
                                    <p className="publication-description">
                                        {pub.description}
                                    </p>
                                    <div className="publication-footer">
                                        <a
                                            href={pub.link}
                                            className="publication-read-more"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Read More
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {publicationsData.length > PUBLICATIONS_PER_PAGE && (
                        <div className="pagination-container">
                            <a href="#container-our-publications">
                                <button
                                    className="pagination-button"
                                    onClick={() =>
                                        setCurrentPublicationsPage((p) =>
                                            Math.max(p - 1, 1)
                                        )
                                    }
                                    disabled={currentPublicationsPage === 1}
                                >
                                    &lt;
                                </button>
                            </a>

                            <span className="pagination-page">
                                {currentPublicationsPage}
                            </span>

                            <a href="#container-our-publications">
                                <button
                                    className="pagination-button"
                                    onClick={() =>
                                        setCurrentPublicationsPage((p) =>
                                            Math.min(
                                                p + 1,
                                                publicationsPagination.totalPages
                                            )
                                        )
                                    }
                                    disabled={
                                        currentPublicationsPage ===
                                        publicationsPagination.totalPages
                                    }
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

export default WorkClient;