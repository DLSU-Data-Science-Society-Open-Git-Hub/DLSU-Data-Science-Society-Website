"use client";

import React, {useState, useEffect, useRef} from "react";
import "../src/styles/home.css";

function Home(){
    const [events, setEvents] = useState([]);
    const [publications, setPublications] = useState([]);
    const [coreOfficers, setCoreOfficers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentEventIndex, setCurrentEventIndex] = useState(0);
    const [currentPubIndex, setCurrentPubIndex] = useState(0);
    const [isEventAnimating, setIsEventAnimating] = useState(false);
    const [isPubAnimating, setIsPubAnimating] = useState(false);
    
    // Use refs to track track elements
    const eventTrackRef = useRef(null);
    const pubTrackRef = useRef(null);
    const eventCardsRef = useRef([]);
    const pubCardsRef = useRef([]);

    useEffect(() => {
        // Fetch events, publications, and officers from the API
        const fetchData = async () => {
            try {
                // Fetch events
                const eventsResponse = await fetch('/api/events');
                if (!eventsResponse.ok) throw new Error('Failed to fetch events');
                const eventsData = await eventsResponse.json();
                
                // Fetch publications
                const pubsResponse = await fetch('/api/pubs');
                if (!pubsResponse.ok) throw new Error('Failed to fetch publications');
                const pubsData = await pubsResponse.json();
                
                // Fetch users/officers
                const usersResponse = await fetch('/api/users');
                if (!usersResponse.ok) throw new Error('Failed to fetch users');
                const usersData = await usersResponse.json();
                
                // Filter core officers (president, vice president, secretary)
                const coreRoles = ['president', 'vice president', 'secretary'];
                const filteredCoreOfficers = usersData.filter(user => 
                    coreRoles.includes(user.role?.toLowerCase())
                );
                
                setEvents(eventsData);
                setPublications(pubsData);
                setCoreOfficers(filteredCoreOfficers);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Format date function
    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    };

    // Helper function to get circular index
    const getCircularIndex = (index, arrayLength) => {
        if (arrayLength === 0) return 0;
        return ((index % arrayLength) + arrayLength) % arrayLength;
    };

    // Helper function to get display name
    const getDisplayName = (officer) => {
        if (officer.fullName && officer.fullName.trim() !== '') {
            return officer.fullName;
        }
        return officer.email.split('@')[0];
    };

    // Helper function to format role
    const formatRole = (role) => {
        return role.split(' ').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    // Simple event carousel functions with DOM manipulation
    const nextEvent = () => {
        if (events.length > 0 && !isEventAnimating) {
            setIsEventAnimating(true);
            
            // Move the track with CSS transition
            if (eventTrackRef.current) {
                eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                eventTrackRef.current.style.transform = 'translateX(calc(-50% - 340px))';
            }
            
            // Wait for transition to complete
            setTimeout(() => {
                // Update index without triggering re-render yet
                const newIndex = getCircularIndex(currentEventIndex + 1, events.length);
                
                // Temporarily remove transition to reset position
                if (eventTrackRef.current) {
                    eventTrackRef.current.style.transition = 'none';
                    eventTrackRef.current.style.transform = 'translateX(-50%)';
                    
                    // Force reflow
                    eventTrackRef.current.offsetHeight;
                    
                    // Restore transition
                    eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                }
                
                // Update state after DOM manipulation
                setCurrentEventIndex(newIndex);
                
                // Re-enable buttons
                setIsEventAnimating(false);
            }, 500);
        }
    };

    const prevEvent = () => {
        if (events.length > 0 && !isEventAnimating) {
            setIsEventAnimating(true);
            
            // Move the track with CSS transition
            if (eventTrackRef.current) {
                eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                eventTrackRef.current.style.transform = 'translateX(calc(-50% + 340px))';
            }
            
            // Wait for transition to complete
            setTimeout(() => {
                // Update index without triggering re-render yet
                const newIndex = getCircularIndex(currentEventIndex - 1, events.length);
                
                // Temporarily remove transition to reset position
                if (eventTrackRef.current) {
                    eventTrackRef.current.style.transition = 'none';
                    eventTrackRef.current.style.transform = 'translateX(-50%)';
                    
                    // Force reflow
                    eventTrackRef.current.offsetHeight;
                    
                    // Restore transition
                    eventTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                }
                
                // Update state after DOM manipulation
                setCurrentEventIndex(newIndex);
                
                // Re-enable buttons
                setIsEventAnimating(false);
            }, 500);
        }
    };

    // Simple publications carousel functions with DOM manipulation
    const nextPub = () => {
        if (publications.length > 0 && !isPubAnimating) {
            setIsPubAnimating(true);
            
            if (pubTrackRef.current) {
                pubTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                pubTrackRef.current.style.transform = 'translateX(calc(-50% - 340px))';
            }
            
            setTimeout(() => {
                const newIndex = getCircularIndex(currentPubIndex + 1, publications.length);
                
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
        if (publications.length > 0 && !isPubAnimating) {
            setIsPubAnimating(true);
            
            if (pubTrackRef.current) {
                pubTrackRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                pubTrackRef.current.style.transform = 'translateX(calc(-50% + 340px))';
            }
            
            setTimeout(() => {
                const newIndex = getCircularIndex(currentPubIndex - 1, publications.length);
                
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
                <div className="introduction">
                    <div className="introduction-photo">
                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769156375/DSS_Introduction_Photo_ari1qz.png" alt="DSS Introduction Photo"></img>
                    </div>
                    <div className="introduction-text">
                        <h1 className="introduction-slogan">Building a diverse community to transform data into action.</h1>
                        <p className="introduction-description">The DLSU Data Science Society is the premier data science organization at De La Salle University. It is dedicated to fostering a strong data science community by connecting students, faculty, and industry professionals.</p>
                        <a href="about" className="home-link"><button className="button-aboutus">About Us</button></a>
                    </div>
                </div>
                <div className="spacer"></div>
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
                        <h1 className="community-label">COMMUNITY</h1>
                        <p className="community-description">We believe in the power of collaboration and shared growth. Join a community where everyone learns, teaches, and thrives together.</p>
                    </div>
                    <div className="button-community">
                        <a href=" https://bit.ly/DSSMembershipForm" target="_blank"><button className="button-join-as-member">Join As Member</button></a>
                        <a href="https://bit.ly/DSSOfficerApplication" target="_blank"><button className="button-join-as-officer">Join As Officer</button></a>
                    </div>
                    <div className="community-count-container">
                        <div className="total-members">
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158070/Group_Icon_knsaqi.png" alt="Group Icon" className="group-icon"></img>
                            <p className="total-member-count">321 Total Members</p>
                            <div className="polygon-green"></div>
                            <div className="polygon-pointy-green"></div>
                        </div>
                        <div className="active-members">
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158231/Person_Icon_itanil.png" alt="Person Icon" className="person-icon"></img>
                            <p className="active-member-count">321 Active Members</p>
                            <div className="polygon-orange"></div>
                            <div className="polygon-pointy-orange"></div>
                        </div>
                        <div className="followers">
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155794/Cellphone_Icon_a15okw.png" alt="Cellphone Icon" className="cellphone-icon"></img>
                            <p className="follower-count">884 Followers</p>
                            <div className="polygon-yellow"></div>
                            <div className="polygon-pointy-yellow"></div>
                        </div>
                    </div>
                </div>

                <div className="services-and-events">
                    <div className="polygon0-33"></div>
                    <div className="polygon0-66"></div>
                    <div className="services">
                        <h1 className="services-label">Services</h1>
                        <p className="services-description">We offer comprehensive data services to help you turn raw information into actionable insights. Our team specializes in data analysis and visualization, transforming complex datasets into clear, meaningful stories. Partner with us to make smarter, data-driven decisions.</p>
                        <a href="services" className="home-link"><button className="button-services">Learn More</button></a>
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
                        <h1 className="events-label">Events</h1>
                        <div className="events-container">
                            {/* Only show buttons if there are more than 3 events */}
                            {events.length > 3 && (
                                <button className="carousel-btn prev-btn" onClick={prevEvent} disabled={isEventAnimating}>
                                    <span>&#8249;</span>
                                </button>
                            )}
                            <div className="events-carousel">
                                <div className="carousel-track" ref={eventTrackRef}>
                                    {loading ? (
                                        Array.from({ length: 5 }).map((_, index) => (
                                            <div key={`loading-event-${index}`} className={`carousel-card card-${index - 2}`}>
                                                <div className="event-card">
                                                    <div className="loading-photo">Loading...</div>
                                                    <p className="event-title">Loading Event...</p>
                                                    <br />
                                                    <p className="event-date">MM/DD/YYYY</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : events.length > 0 ? (
                                        // If 3 or fewer events, show them all without carousel effect
                                        events.length <= 3 ? (
                                            // Static display for 3 or fewer events
                                            events.map((event, index) => (
                                                <div 
                                                    key={event._id}
                                                    className="carousel-card"
                                                >
                                                    <div className="event-card">
                                                        <img 
                                                            src={event.image} 
                                                            alt={event.title} 
                                                            className="event-photo"
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                            }}
                                                        />
                                                        <p className="event-title">{event.title}</p>
                                                        <br />
                                                        <p className="event-date">{formatDate(event.date)}</p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            // Carousel display for more than 3 events
                                            [-2, -1, 0, 1, 2].map((relativeIndex) => {
                                                const actualIndex = getCircularIndex(currentEventIndex + relativeIndex, events.length);
                                                const event = events[actualIndex];
                                                
                                                return event ? (
                                                    <div 
                                                        key={`${event._id}-${relativeIndex}-${currentEventIndex}`}
                                                        className={`carousel-card card-${relativeIndex}`}
                                                        ref={el => eventCardsRef.current[relativeIndex + 2] = el}
                                                    >
                                                        <div className="event-card">
                                                            <img 
                                                                src={event.image} 
                                                                alt={event.title} 
                                                                className="event-photo"
                                                                onError={(e) => {
                                                                    e.target.onerror = null;
                                                                }}
                                                            />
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
                            {/* Only show buttons if there are more than 3 events */}
                            {events.length > 3 && (
                                <button className="carousel-btn next-btn" onClick={nextEvent} disabled={isEventAnimating}>
                                    <span>&#8250;</span>
                                </button>
                            )}
                        </div>
                        <a href="our-work" className="home-link"><button className="button-events">See More Events</button></a>
                        <div className="polygon4"></div>
                        <div className="polygon5"></div>
                        <div className="polygon6"></div>
                    </div>
                    <div className="polygon6-20"></div>
                    <div className="polygon6-40"></div>
                </div>

                <div className="pubs">
                    <div className="pubs-title">
                        <span className="pubs-title1">DSS </span>
                        <span className="pubs-title2">Publications</span>
                    </div>
                    <div className="pubs-container">
                        {/* Only show buttons if there are more than 3 publications */}
                        {publications.length > 3 && (
                            <button className="carousel-btn prev-btn" onClick={prevPub} disabled={isPubAnimating}>
                                <span>&#8249;</span>
                            </button>
                        )}
                        <div className="pubs-carousel">
                            <div className="carousel-track" ref={pubTrackRef}>
                                {loading ? (
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <div key={`loading-pub-${index}`} className={`carousel-card card-${index - 2}`}>
                                            <div className="pubs-card">
                                                <div className="loading-photo">Loading...</div>
                                                <p className="pubs-title-text">Loading Publication...</p>
                                                <br />
                                                <p className="pubs-postedby">Author</p>
                                                <br />
                                                <p className="pubs-date">MM/DD/YYYY</p>
                                                <br />
                                                <p className="pubs-description">Loading description...</p>
                                                <div className="pubs-button-place">
                                                    <button className="pubs-button" disabled>Read More</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : publications.length > 0 ? (
                                    // If 3 or fewer publications, show them all without carousel effect
                                    publications.length <= 3 ? (
                                        // Static display for 3 or fewer publications
                                        publications.map((pub, index) => (
                                            <div 
                                                key={pub._id}
                                                className="carousel-card"
                                            >
                                                <div className="pubs-card">
                                                    <div className="pub-details-container">
                                                        <img 
                                                            src={pub.image} 
                                                            alt={pub.title} 
                                                            className="pubs-photo"
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                            }}
                                                        />
                                                        <p className="pubs-title-text">{pub.title}</p>
                                                        <br />
                                                        <p className="pubs-postedby">Posted By: {pub.postedBy}</p>
                                                        <br />
                                                        <p className="pubs-date">{formatDate(pub.postedAt)}</p>
                                                        <br />
                                                        <p className="pubs-description">
                                                            {pub.description.length > 200 
                                                                ? `${pub.description.substring(0, 200)}...` 
                                                                : pub.description}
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
                                        // Carousel display for more than 3 publications
                                        [-2, -1, 0, 1, 2].map((relativeIndex) => {
                                            const actualIndex = getCircularIndex(currentPubIndex + relativeIndex, publications.length);
                                            const pub = publications[actualIndex];
                                            
                                            return pub ? (
                                                <div 
                                                    key={`${pub._id}-${relativeIndex}-${currentPubIndex}`}
                                                    className={`carousel-card card-${relativeIndex}`}
                                                    ref={el => pubCardsRef.current[relativeIndex + 2] = el}
                                                >
                                                    <div className="pubs-card">
                                                        <img 
                                                            src={pub.image} 
                                                            alt={pub.title} 
                                                            className="pubs-photo"
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                            }}
                                                        />
                                                        <div className="pub-details-container">
                                                            <p className="pubs-title-text">{pub.title}</p>
                                                            <br />
                                                            <p className="pubs-postedby"><b>Posted By:</b> {pub.postedBy}</p>
                                                            <br />
                                                            <p className="pubs-date">{formatDate(pub.postedAt)}</p>
                                                            <br />
                                                            <p className="pubs-description">
                                                                {pub.description.length > 150 
                                                                    ? `${pub.description.substring(0, 150)}...` 
                                                                    : pub.description}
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
                        {publications.length > 3 && (
                            <button className="carousel-btn next-btn" onClick={nextPub} disabled={isPubAnimating}>
                                <span>&#8250;</span>
                            </button>
                        )}
                    </div>
                    <a href="our-work" className="home-link"><button className="button-pubs">Read More Publications</button></a>
                </div>

                <div className="officers">
                    <h1 className="officers-title">OFFICERS</h1>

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

                    <div className="officer-photos">
                        {loading ? (
                            // Loading placeholders
                            Array.from({ length: 3 }).map((_, index) => (
                                <div key={`loading-officer-${index}`} className={`officer-card${index + 1}`}>
                                    <div className={`officer${index + 1}-photo`}>
                                        <div className="loading-photo" style={{height: "100%", width: "100%"}}>Loading...</div>
                                    </div>
                                    <p className={`officer${index + 1}-name`}>Loading...</p>
                                    <p className={`officer${index + 1}-position`}>Loading...</p>
                                </div>
                            ))
                        ) : coreOfficers.length > 0 ? (
                            // Map through core officers and assign them to the appropriate card based on role
                            <>
                                {coreOfficers.map(officer => {
                                    const role = officer.role?.toLowerCase();
                                    if (role === 'vice president') {
                                        return (
                                            <div key={officer._id} className="officer-card1">
                                                <div className="officer1-photo">
                                                    <img 
                                                        src={officer.image || null} 
                                                        alt={getDisplayName(officer)}
                                                    />
                                                </div>
                                                <p className="officer1-name">{getDisplayName(officer)}</p>
                                                <p className="officer1-position">{formatRole(officer.role)}</p>
                                            </div>
                                        );
                                    } else if (role === 'president') {
                                        return (
                                            <div key={officer._id} className="officer-card2">
                                                <div className="officer2-photo">
                                                    <img 
                                                        src={officer.image || null} 
                                                        alt={getDisplayName(officer)}
                                                    />
                                                </div>
                                                <p className="officer2-name">{getDisplayName(officer)}</p>
                                                <p className="officer2-position">{formatRole(officer.role)}</p>
                                            </div>
                                        );
                                    } else if (role === 'secretary') {
                                        return (
                                            <div key={officer._id} className="officer-card3">
                                                <div className="officer3-photo">
                                                    <img 
                                                        src={officer.image || null} 
                                                        alt={getDisplayName(officer)}
                                                    />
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
                            // Fallback if no officers found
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
                        <button className="button-officers">See the Rest</button>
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

export default Home;