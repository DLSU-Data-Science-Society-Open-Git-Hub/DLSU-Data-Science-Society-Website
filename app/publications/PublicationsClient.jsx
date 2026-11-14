"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import "../../src/styles/our-work.css";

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

function PublicationsClient({ publicationsData = [] }) {
    const [currentPage, setCurrentPage] = useState(1);

    const pagination = useMemo(
        () => paginate(publicationsData, currentPage, PUBLICATIONS_PER_PAGE),
        [publicationsData, currentPage]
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
            .querySelectorAll(".publication-card, .pagination-container")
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
            <div id="container-our-publications"></div>

            <div className="container-our-work">
                <div className="container-our-publications">
                    <div className="our-publications-title">
                        <span className="our-publications-title1">OUR </span>
                        <span className="our-publications-title2">PUBLICATIONS</span>
                    </div>

                    {publicationsData.length === 0 ? (
                        <p style={{ textAlign: "center", color: "#666", padding: "40px" }}>
                            No publications available at the moment. Check back soon!
                        </p>
                    ) : (
                        <div className="container-publications">
                            {pagination.sliced.map((pub) => (
                                <div key={pub._id || pub.title} className="publication-card">
                                    <div className="publication-image-placeholder">
                                        <img src={pub.image} alt={pub.title} />
                                    </div>
                                    <div className="publication-content">
                                        <h3 className="publication-title">{pub.title}</h3>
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
                                            {/* Goes to the internal detail page, not the FB post */}
                                            <Link
                                                href={`/publications/${pub._id}`}
                                                className="publication-read-more"
                                            >
                                                Read More
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {publicationsData.length > PUBLICATIONS_PER_PAGE && (
                        <div className="pagination-container">
                            <a href="#container-our-publications">
                                <button
                                    className="pagination-button"
                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                    disabled={currentPage === 1}
                                >
                                    &lt;
                                </button>
                            </a>

                            <span className="pagination-page">{currentPage}</span>

                            <a href="#container-our-publications">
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

export default PublicationsClient;