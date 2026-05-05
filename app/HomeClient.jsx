"use client";

import React, { useState, useRef, useEffect } from "react";
import "../src/styles/home.css";

// Hook: adds .animate class to each ref'd element when it enters the viewport
function useScrollAnimation(refs) {
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("animate");
                        observer.unobserve(entry.target); // fire once
                    }
                });
            },
            { threshold: 0.15 }
        );

        refs.forEach((ref) => {
            if (ref.current) observer.observe(ref.current);
        });

        return () => observer.disconnect();
    }, [refs]);
}

function HomeClient({ eventsData = [], publicationsData = [], coreOfficers = [] }) {
    const [currentEventIndex, setCurrentEventIndex] = useState(0);
    const [currentPubIndex, setCurrentPubIndex] = useState(0);
    const [isEventAnimating, setIsEventAnimating] = useState(false);
    const [isPubAnimating, setIsPubAnimating] = useState(false);

    const eventTrackRef = useRef(null);
    const pubTrackRef = useRef(null);
    const eventCardsRef = useRef([]);
    const pubCardsRef = useRef([]);

    // Scroll animation refs
    const communityLabelRef      = useRef(null);
    const communityDescRef       = useRef(null);
    const communityBtnRef        = useRef(null);
    const communityCountRef      = useRef(null);
    const totalMembersRef        = useRef(null);
    const activeMembersRef       = useRef(null);
    const followersRef           = useRef(null);

    const servicesLabelRef       = useRef(null);
    const servicesDescRef        = useRef(null);
    const servicesBtnRef         = useRef(null);

    const eventsLabelRef         = useRef(null);
    const eventsContainerRef     = useRef(null);
    const eventsBtnRef           = useRef(null);

    const pubsTitleRef           = useRef(null);
    const pubsContainerRef       = useRef(null);
    const pubsBtnRef             = useRef(null);

    const officersTitleRef       = useRef(null);
    const officerPhotosRef       = useRef(null);
    const officersBtnRef         = useRef(null);

    useScrollAnimation([
        communityLabelRef, communityDescRef, communityBtnRef, communityCountRef,
        totalMembersRef, activeMembersRef, followersRef,
        servicesLabelRef, servicesDescRef, servicesBtnRef,
        eventsLabelRef, eventsContainerRef, eventsBtnRef,
        pubsTitleRef, pubsContainerRef, pubsBtnRef,
        officersTitleRef, officerPhotosRef, officersBtnRef,
    ]);

    // Format date function
    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: '2-digit'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    };

    const getCircularIndex = (index, arrayLength) => {
        if (arrayLength === 0) return 0;
        return ((index % arrayLength) + arrayLength) % arrayLength;
    };

    const getDisplayName = (officer) => {
        if (officer.fullName && officer.fullName.trim() !== '') return officer.fullName;
        return officer.email.split('@')[0];
    };

    const formatRole = (role) => {
        return role.split(' ').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    // Add this helper function before your carousel functions
    const getCardWidth = () => {
        const vw = window.innerWidth;
        if (vw <= 480) {
            // 280px card + 53px * 2 margin-inline = 386px step
            return 280 + 53 * 2;
        } else if (vw <= 768) {
            // 280px card + 53px * 2 margin-inline = 386px step
            return 280 + 53 * 2;
        } else if (vw <= 1200) {
            // 270px card + 10px * 2 margin-inline = 290px step
            return 270 + 10 * 2;
        } else {
            // desktop: calc((77vw * 0.92) / 3 - 10px) + 10px margins = (77vw * 0.92) / 3
            return (vw * 0.77) / 3 - 10;
        }
    };

    const nextEvent = () => {
        if (eventsData.length > 0 && !isEventAnimating) {
            setIsEventAnimating(true);
            if (eventTrackRef.current) {
                const cardWidth = getCardWidth();
                eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                eventTrackRef.current.style.transform = `translateX(calc(-50% - ${cardWidth}px))`;
            }
            setTimeout(() => {
                const newIndex = getCircularIndex(currentEventIndex + 1, eventsData.length);
                if (eventTrackRef.current) {
                    eventTrackRef.current.style.transition = 'none';
                    eventTrackRef.current.style.transform = 'translateX(-50%)';
                    eventTrackRef.current.offsetHeight;
                    eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                }
                setCurrentEventIndex(newIndex);
                setIsEventAnimating(false);
            }, 500);
        }
    };

    const prevEvent = () => {
        if (eventsData.length > 0 && !isEventAnimating) {
            setIsEventAnimating(true);
            if (eventTrackRef.current) {
                const cardWidth = getCardWidth();
                eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                eventTrackRef.current.style.transform = `translateX(calc(-50% + ${cardWidth}px))`;
            }
            setTimeout(() => {
                const newIndex = getCircularIndex(currentEventIndex - 1, eventsData.length);
                if (eventTrackRef.current) {
                    eventTrackRef.current.style.transition = 'none';
                    eventTrackRef.current.style.transform = 'translateX(-50%)';
                    eventTrackRef.current.offsetHeight;
                    eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                }
                setCurrentEventIndex(newIndex);
                setIsEventAnimating(false);
            }, 500);
        }
    };

    const nextPub = () => {
        if (publicationsData.length > 0 && !isPubAnimating) {
            setIsPubAnimating(true);
            if (pubTrackRef.current) {
                const cardWidth = getCardWidth();
                pubTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                pubTrackRef.current.style.transform = `translateX(calc(-50% - ${cardWidth}px))`;
            }
            setTimeout(() => {
                const newIndex = getCircularIndex(currentPubIndex + 1, publicationsData.length);
                if (pubTrackRef.current) {
                    pubTrackRef.current.style.transition = 'none';
                    pubTrackRef.current.style.transform = 'translateX(-50%)';
                    pubTrackRef.current.offsetHeight;
                    pubTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                }
                setCurrentPubIndex(newIndex);
                setIsPubAnimating(false);
            }, 500);
        }
    };

    const prevPub = () => {
        if (publicationsData.length > 0 && !isPubAnimating) {
            setIsPubAnimating(true);
            if (pubTrackRef.current) {
                const cardWidth = getCardWidth();
                pubTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                pubTrackRef.current.style.transform = `translateX(calc(-50% + ${cardWidth}px))`;
            }
            setTimeout(() => {
                const newIndex = getCircularIndex(currentPubIndex - 1, publicationsData.length);
                if (pubTrackRef.current) {
                    pubTrackRef.current.style.transition = 'none';
                    pubTrackRef.current.style.transform = 'translateX(-50%)';
                    pubTrackRef.current.offsetHeight;
                    pubTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                }
                setCurrentPubIndex(newIndex);
                setIsPubAnimating(false);
            }, 500);
        }
    };

    return (
        <>
            <div className="page">
                {/* INTRODUCTION */}
                <div className="introduction">
                    <div className="introduction-photo">
                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769156375/DSS_Introduction_Photo_ari1qz.png" alt="DSS Introduction Photo" />
                    </div>
                    <div className="introduction-text">
                        <h1 className="introduction-slogan">
                            Building a diverse community to transform <span>data into action</span>
                        </h1>
                        <p className="introduction-description">
                            The <span>DLSU Data Science Society</span> is the premier data science organization at De La Salle University. It is dedicated to fostering a strong data science community by connecting students, faculty, and industry professionals.
                        </p>
                        <a href="about" className="home-link">
                            <button className="button-aboutus">About Us</button>
                        </a>
                    </div>
                </div>

                <div className="spacer"></div>

                {/* COMMUNITY */}
                <div className="community">
                    <div className="container-fluid">
                        <div className="background">
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                        </div>
                    </div>

                    <div className="community-text">
                        <h1 className="community-label" ref={communityLabelRef}>COMMUNITY</h1>
                        <p className="community-description" ref={communityDescRef}>
                            We believe in the power of collaboration and shared growth. Join a community where everyone learns, teaches, and thrives together.
                        </p>
                    </div>
                    <div className="button-community" ref={communityBtnRef}>
                        <a href=" https://bit.ly/DSSMembershipForm" target="_blank"><button className="button-join-as-member">Join As Member</button></a>
                        <a href="https://bit.ly/DSSOfficerApplication" target="_blank"><button className="button-join-as-officer">Join As Officer</button></a>
                    </div>
                    <div className="community-count-container" ref={communityCountRef}>
                        <div className="total-members" ref={totalMembersRef}>
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158070/Group_Icon_knsaqi.png" alt="Group Icon" className="group-icon" />
                            <p className="total-member-count">321 Total Members</p>
                            <div className="polygon-green"></div>
                            <div className="polygon-pointy-green"></div>
                        </div>
                        <div className="active-members" ref={activeMembersRef}>
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158231/Person_Icon_itanil.png" alt="Person Icon" className="person-icon" />
                            <p className="active-member-count">321 Active Members</p>
                            <div className="polygon-orange"></div>
                            <div className="polygon-pointy-orange"></div>
                        </div>
                        <div className="followers" ref={followersRef}>
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155794/Cellphone_Icon_a15okw.png" alt="Cellphone Icon" className="cellphone-icon" />
                            <p className="follower-count">884 Followers</p>
                            <div className="polygon-yellow"></div>
                            <div className="polygon-pointy-yellow"></div>
                        </div>
                    </div>
                </div>

                {/* SERVICES & EVENTS */}
                <div className="services-and-events">
                    <div className="polygon0-33"></div>
                    <div className="polygon0-66"></div>
                    <div className="services">
                        <h1 className="services-label" ref={servicesLabelRef}>Services</h1>
                        <p className="services-description" ref={servicesDescRef}>
                            We offer comprehensive data services to help you turn raw information into actionable insights. Our team specializes in data analysis and visualization, transforming complex datasets into clear, meaningful stories. Partner with us to make smarter, data-driven decisions.
                        </p>
                        <a href="services" className="home-link">
                            <button className="button-services" ref={servicesBtnRef}>Learn More</button>
                        </a>
                        <div className="polygon1"></div>
                        <div className="polygon2"></div>
                        <div className="polygon3"></div>
                    </div>
                    <div className="polygon3-20"></div>
                    <div className="polygon3-40"></div>
                    <div className="filler">
                        <div className="polygon1-filler"></div>
                        <div className="polygon2-filler"></div>
                    </div>
                    <div className="polygon3-60"></div>
                    <div className="polygon3-80"></div>
                    <div className="events">
                        <h1 className="events-label" ref={eventsLabelRef}>Events</h1>
                        <div className="events-container" ref={eventsContainerRef}>
                            {eventsData.length > 3 && (
                                <button className="carousel-btn prev-btn" onClick={prevEvent} disabled={isEventAnimating}>
                                    <span>&#8249;</span>
                                </button>
                            )}
                            <div className="events-carousel">
                                <div className="carousel-track" ref={eventTrackRef}>
                                    {eventsData.length > 0 ? (
                                        eventsData.length <= 3 ? (
                                            eventsData.map((event) => (
                                                <div key={event._id} className="carousel-card">
                                                    <div className="event-card">
                                                        <img src={event.image} alt={event.title} className="event-photo" onError={(e) => { e.target.onerror = null; }} />
                                                        <p className="event-title">{event.title}</p>
                                                        <br />
                                                        <p className="event-date">{formatDate(event.date)}</p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            [-2, -1, 0, 1, 2].map((relativeIndex) => {
                                                const actualIndex = getCircularIndex(currentEventIndex + relativeIndex, eventsData.length);
                                                const event = eventsData[actualIndex];
                                                return event ? (
                                                    <div
                                                        key={`${event._id}-${relativeIndex}-${currentEventIndex}`}
                                                        className={`carousel-card card-${relativeIndex}`}
                                                        ref={el => eventCardsRef.current[relativeIndex + 2] = el}
                                                    >
                                                        <div className="event-card">
                                                            <img src={event.image} alt={event.title} className="event-photo" onError={(e) => { e.target.onerror = null; }} />
                                                            <p className="event-title">{event.title}</p>
                                                            <br />
                                                            <p className="event-date">{formatDate(event.date)}</p>
                                                        </div>
                                                    </div>
                                                ) : null;
                                            })
                                        )
                                    ) : (
                                        <div className="no-data-message">
                                            <p>No events available at the moment. Check back soon!</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {eventsData.length > 3 && (
                                <button className="carousel-btn next-btn" onClick={nextEvent} disabled={isEventAnimating}>
                                    <span>&#8250;</span>
                                </button>
                            )}
                        </div>
                        <a href="our-work" className="home-link">
                            <button className="button-events" ref={eventsBtnRef}>See More Events</button>
                        </a>
                        <div className="polygon4"></div>
                        <div className="polygon5"></div>
                        <div className="polygon6"></div>
                    </div>
                    <div className="polygon6-20"></div>
                    <div className="polygon6-40"></div>
                </div>

                {/* PUBLICATIONS */}
                <div className="pubs">
                    <div className="container-fluid">
                        <div className="background">
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                            <div className="cube"></div>
                        </div>
                    </div>

                    <div className="pubs-title" ref={pubsTitleRef}>
                        <span className="pubs-title1">DSS </span>
                        <span className="pubs-title2">Publications</span>
                    </div>
                    <div className="pubs-container" ref={pubsContainerRef}>
                        {publicationsData.length > 3 && (
                            <button className="carousel-btn prev-btn" onClick={prevPub} disabled={isPubAnimating}>
                                <span>&#8249;</span>
                            </button>
                        )}
                        <div className="pubs-carousel">
                            <div className="carousel-track" ref={pubTrackRef}>
                                {publicationsData.length > 0 ? (
                                    publicationsData.length <= 3 ? (
                                        publicationsData.map((pub) => (
                                            <div key={pub._id} className="carousel-card">
                                                <div className="pubs-card">
                                                    <div className="pub-details-container">
                                                        <img src={pub.image} alt={pub.title} className="pubs-photo" onError={(e) => { e.target.onerror = null; }} />
                                                        <p className="pubs-title-text">{pub.title}</p>
                                                        <br />
                                                        <p className="pubs-date">{formatDate(pub.postedAt)}</p>
                                                        <br />
                                                        <p className="pubs-postedby"><b>Posted By:</b> {pub.postedBy}</p>
                                                        <br />
                                                        <p className="pubs-description">
                                                            {pub.description.length > 200 ? `${pub.description.substring(0, 200)}...` : pub.description}
                                                        </p>
                                                    </div>
                                                    <div className="pubs-button-place">
                                                        <a href={pub.link} target="_blank" rel="noopener noreferrer">
                                                            <button className="pubs-button">Read More</button>
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        [-2, -1, 0, 1, 2].map((relativeIndex) => {
                                            const actualIndex = getCircularIndex(currentPubIndex + relativeIndex, publicationsData.length);
                                            const pub = publicationsData[actualIndex];
                                            return pub ? (
                                                <div
                                                    key={`${pub._id}-${relativeIndex}-${currentPubIndex}`}
                                                    className={`carousel-card card-${relativeIndex}`}
                                                    ref={el => pubCardsRef.current[relativeIndex + 2] = el}
                                                >
                                                    <div className="pubs-card">
                                                        <img src={pub.image} alt={pub.title} className="pubs-photo" onError={(e) => { e.target.onerror = null; }} />
                                                        <div className="pub-details-container">
                                                            <p className="pubs-title-text">{pub.title}</p>
                                                            <br />
                                                            <p className="pubs-date">{formatDate(pub.postedAt)}</p>
                                                            <br />
                                                            <p className="pubs-postedby"><b>Posted By:</b> {pub.postedBy}</p>
                                                            <br />
                                                            <p className="pubs-description">
                                                                {pub.description.length > 150 ? `${pub.description.substring(0, 150)}...` : pub.description}
                                                            </p>
                                                        </div>
                                                        <div className="pubs-button-place">
                                                            <a href={pub.link} target="_blank" rel="noopener noreferrer">
                                                                <button className="pubs-button">Read More</button>
                                                            </a>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : null;
                                        })
                                    )
                                ) : (
                                    <div className="no-data-message">
                                        <p>No publications available at the moment. Check back soon!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        {publicationsData.length > 3 && (
                            <button className="carousel-btn next-btn" onClick={nextPub} disabled={isPubAnimating}>
                                <span>&#8250;</span>
                            </button>
                        )}
                    </div>
                    <a href="our-work" className="home-link">
                        <button className="button-pubs" ref={pubsBtnRef}>Read More Publications</button>
                    </a>
                </div>

                {/* OFFICERS */}
                <div className="officers">
                    <h1 className="officers-title" ref={officersTitleRef}>OFFICERS</h1>

                    <div className="officers-cube-bg">
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                        <div className="officer-cube"></div>
                    </div>

                    <div className="officer-photos" ref={officerPhotosRef}>
                        {coreOfficers.length > 0 ? (
                            <>
                                {coreOfficers.map(officer => {
                                    const role = officer.role?.toLowerCase();
                                    if (role === 'vice president') {
                                        return (
                                            <div key={officer._id} className="officer-card1">
                                                <div className="officer1-photo">
                                                    <img src={officer.image || null} alt={getDisplayName(officer)} />
                                                </div>
                                                <p className="officer1-name">{getDisplayName(officer)}</p>
                                                <p className="officer1-position">{formatRole(officer.role)}</p>
                                            </div>
                                        );
                                    } else if (role === 'president') {
                                        return (
                                            <div key={officer._id} className="officer-card2">
                                                <div className="officer2-photo">
                                                    <img src={officer.image || null} alt={getDisplayName(officer)} />
                                                </div>
                                                <p className="officer2-name">{getDisplayName(officer)}</p>
                                                <p className="officer2-position">{formatRole(officer.role)}</p>
                                            </div>
                                        );
                                    } else if (role === 'secretary') {
                                        return (
                                            <div key={officer._id} className="officer-card3">
                                                <div className="officer3-photo">
                                                    <img src={officer.image || null} alt={getDisplayName(officer)} />
                                                </div>
                                                <p className="officer3-name">{getDisplayName(officer)}</p>
                                                <p className="officer3-position">{formatRole(officer.role)}</p>
                                            </div>
                                        );
                                    }
                                    return null;
                                })}
                            </>
                        ) : (
                            <>
                                <div className="officer-card1">
                                    <div className="officer1-photo">
                                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155622/BulletFernandez_ytry4p.jpg" alt="Officer 1 Photo" />
                                    </div>
                                    <p className="officer1-name">Bullet Andre Fernandez</p>
                                    <p className="officer1-position">Vice President</p>
                                </div>
                                <div className="officer-card2">
                                    <div className="officer2-photo">
                                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158280/SantosQuintyPic_rdcvaj.jpg" alt="Officer 2 Photo" />
                                    </div>
                                    <p className="officer2-name">Quinty Santos</p>
                                    <p className="officer2-position">President</p>
                                </div>
                                <div className="officer-card3">
                                    <div className="officer3-photo">
                                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158205/Meia_xcwp1n.jpg" alt="Officer 3 Photo" />
                                    </div>
                                    <p className="officer3-name">Meia Richelle</p>
                                    <p className="officer3-position">Secretary</p>
                                </div>
                            </>
                        )}
                    </div>
                    <a href="officers" className="home-link">
                        <button className="button-officers" ref={officersBtnRef}>See the Rest</button>
                    </a>
                    <div className="polygon6-60"></div>
                    <div className="polygon6-80"></div>
                    <div className="polygon7"></div>
                    <div className="polygon8"></div>
                </div>
            </div>
        </>
    );
}

export default HomeClient;