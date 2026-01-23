"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/our-work.css"

function Work() {
    const [eventsData, setEventsData] = useState([]);
    const [publicationsData, setPublicationsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Pagination states for events
    const [currentEventsPage, setCurrentEventsPage] = useState(1);
    const eventsPerPage = 6;
    
    // Pagination states for publications
    const [currentPublicationsPage, setCurrentPublicationsPage] = useState(1);
    const publicationsPerPage = 6;

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/events");
                const data = await response.json();
                setEventsData(data);
            } catch (error) {
                console.error("Error fetching events:", error);
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    useEffect(() => {
        const fetchPublications = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/pubs");
                const data = await response.json();
                setPublicationsData(data);
            } catch (error) {
                console.error("Error fetching publications:", error);
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchPublications();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return "";
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Calculate paginated events
    const eventsTotalPages = Math.ceil(eventsData.length / eventsPerPage);
    const eventsStartIndex = (currentEventsPage - 1) * eventsPerPage;
    const eventsEndIndex = eventsStartIndex + eventsPerPage;
    const paginatedEvents = eventsData.slice(eventsStartIndex, eventsEndIndex);

    // Calculate paginated publications
    const publicationsTotalPages = Math.ceil(publicationsData.length / publicationsPerPage);
    const publicationsStartIndex = (currentPublicationsPage - 1) * publicationsPerPage;
    const publicationsEndIndex = publicationsStartIndex + publicationsPerPage;
    const paginatedPublications = publicationsData.slice(publicationsStartIndex, publicationsEndIndex);

    // Event pagination handlers
    const goToPrevEventsPage = () => {
        if (currentEventsPage > 1) {
            setCurrentEventsPage(currentEventsPage - 1);
        }
    };

    const goToNextEventsPage = () => {
        if (currentEventsPage < eventsTotalPages) {
            setCurrentEventsPage(currentEventsPage + 1);
        }
    };

    // Publication pagination handlers
    const goToPrevPublicationsPage = () => {
        if (currentPublicationsPage > 1) {
            setCurrentPublicationsPage(currentPublicationsPage - 1);
        }
    };

    const goToNextPublicationsPage = () => {
        if (currentPublicationsPage < publicationsTotalPages) {
            setCurrentPublicationsPage(currentPublicationsPage + 1);
        }
    };

    if (loading) return <div className="container-our-work">Loading...</div>;
    if (error) return <div className="container-our-work">Error loading data</div>;

    return (
        <>
            <div id="container-our-events"></div>
            <div className="container-our-work">
                <div className="container-our-events">
                    <div className="our-events-title">
                        <span className="our-events-title1">OUR </span>
                        <span className="our-events-title2">EVENTS</span>
                    </div>
                    
                    <div className="container-events">
                        {paginatedEvents.map((event, index) => (
                            <div key={index} className="event-card">
                                <div className="event-image-placeholder">
                                    <img src={event.image} alt={event.title}/>
                                </div>
                                <div className="event-content">
                                    <h3 className="event-title">{event.title}</h3>
                                    <div className="event-meta">
                                        <p className="event-date">{formatDate(event.date)}</p>
                                    </div>
                                    <p className="event-description">
                                        {event.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* Events Pagination */}
                    {eventsData.length > eventsPerPage && (
                        <div className="pagination-container">
                            <a href="#container-our-events"><button 
                                className="pagination-button"
                                onClick={goToPrevEventsPage}
                                disabled={currentEventsPage === 1}
                            >
                                &lt;
                            </button></a>
                            <span className="pagination-page">
                                {currentEventsPage}
                            </span>
                            <a href="#container-our-events"><button 
                                className="pagination-button"
                                onClick={goToNextEventsPage}
                                disabled={currentEventsPage === eventsTotalPages}
                            >
                                &gt;
                            </button></a>
                        </div>
                    )}
                </div>
                
                <div className="section-divider" id="container-our-publications"></div>
                
                <div className="container-our-publications">
                    <div className="our-publications-title">
                        <span className="our-publications-title1">OUR </span>
                        <span className="our-publications-title2">PUBLICATIONS</span>
                    </div>
                    
                    <div className="container-publications">
                        {paginatedPublications.map((pub, index) => (
                            <div key={index} className="publication-card">
                                <div className="publication-image-placeholder">
                                    <img src={pub.image} alt={pub.title} />
                                </div>
                                <div className="publication-content">
                                    <h3 className="publication-title">{pub.title}</h3>
                                    <div className="publication-meta">
                                        <p className="publication-date">{formatDate(pub.postedAt)}</p>
                                        <p className="publication-author">Posted by: {pub.postedBy}</p>
                                    </div>
                                    <p className="publication-description">
                                        {pub.description}
                                    </p>
                                    <div className="publication-footer">
                                        <a href={pub.link} className="publication-read-more">Read More</a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* Publications Pagination */}
                    {publicationsData.length > publicationsPerPage && (
                        <div className="pagination-container">
                            <a href="#container-our-publications"><button 
                                className="pagination-button"
                                onClick={goToPrevPublicationsPage}
                                disabled={currentPublicationsPage === 1}
                            >
                                &lt;
                            </button></a>
                            <span className="pagination-page">
                                {currentPublicationsPage}
                            </span>
                            <a href="#container-our-publications"><button 
                                className="pagination-button"
                                onClick={goToNextPublicationsPage}
                                disabled={currentPublicationsPage === publicationsTotalPages}
                            >
                                &gt;
                            </button></a>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default Work;