"use client";

import React, {useState, useEffect} from "react";
import "../src/styles/home.css";

function Home(){
    return (
        <>
            <div className="page">
                <div className="introduction">
                    <div className="introduction-photo">
                        <img src="/DSS_Introduction_Photo.PNG" alt="DSS Introduction Photo"></img>
                    </div>
                    <div className="introduction-text">
                        <h1 className="introduction-slogan">Building a diverse community to transform data into action.</h1>
                        <p className="introduction-description">The DLSU Data Science Society is the premier data science organization at De La Salle University. It is dedicated to fostering a strong data science community by connecting students, faculty, and industry professionals.</p>
                        <a href="about" className="home-link"><button className="button-aboutus">About Us</button></a>
                    </div>
                </div>

                <div className="community">
                    <div className="community-text">
                        <h1 className="community-label">COMMUNITY</h1>
                        <p className="community-description">We believe in the power of collaboration and shared growth. Join a community where everyone learns, teaches, and thrives together.</p>
                    </div>
                    <div className="button-community">
                        <button className="button-join-as-member">Join As Member</button>
                        <button className="button-join-as-officer">Join As Officer</button>
                    </div>
                    <div className="community-count-container">
                        <div className="total-members">
                            <img src="/Group_Icon.PNG" alt="Group Icon" className="group-icon"></img>
                            <p className="total-member-count">321 Total Members</p>
                            <div className="polygon-green"></div>
                            <div className="polygon-pointy-green"></div>
                        </div>
                        <div className="active-members">
                            <img src="/Person_Icon.PNG" alt="Person Icon" className="person-icon"></img>
                            <p className="active-member-count">321 Active Members</p>
                            <div className="polygon-orange"></div>
                            <div className="polygon-pointy-orange"></div>
                        </div>
                        <div className="followers">
                            <img src="/Cellphone_Icon.PNG" alt="Cellphone Icon" className="cellphone-icon"></img>
                            <p className="follower-count">884 Followers</p>
                            <div className="polygon-yellow"></div>
                            <div className="polygon-pointy-yellow"></div>
                        </div>
                    </div>
                </div>

                <div className="services-and-events">
                    <div className="services">
                        <h1 className="services-label">Services</h1>
                        <p className="services-description">We offer comprehensive data services to help you turn raw information into actionable insights. Our team specializes in data analysis and visualization, transforming complex datasets into clear, meaningful stories. Partner with us to make smarter, data-driven decisions.</p>
                        <a href="services" className="home-link"><button className="button-services">Learn More</button></a>
                        <div className="polygon1"></div>
                        <div className="polygon2"></div>
                        <div className="polygon3"></div>
                    </div>
                    <div className="filler">
                        <div className="polygon1-filler"></div>
                        <div className="polygon2-filler"></div>
                    </div>
                    <div className="events">
                        <h1 className="events-label">Events</h1>
                        <div className="events-place">
                            <div className="example-event1">
                                <img src="?Example-Event1-Photo" alt="Example Event Photo" className="example-event1-photo"></img>
                                <p className="example-event1-title">Title 1</p>
                                <br />
                                <p className="example-event1-date">1/1/2025</p>
                            </div>
                            <div className="example-event2">
                                <img src="/Example-Event2-Photo" alt="Example Event Photo" className="example-event2-photo"></img>
                                <p className="example-event2-title">Title 2</p>
                                <br />
                                <p className="example-event2-date">1/1/2025</p>
                            </div>
                            <div className="example-event1">
                                <img src="/Example-Event3-Photo" alt="Example Event Photo" className="example-event3-photo"></img>
                                <p className="example-event3-title">Title 3</p>
                                <br />
                                <p className="example-event3-date">1/1/2025</p>
                            </div>
                        </div>
                        <a href="our-work" className="home-link"><button className="button-events">See More</button></a>
                        <div className="polygon4"></div>
                        <div className="polygon5"></div>
                        <div className="polygon6"></div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Home;
