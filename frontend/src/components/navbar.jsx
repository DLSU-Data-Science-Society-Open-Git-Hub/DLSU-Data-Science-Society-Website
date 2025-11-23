"use client";

import React, {useState, useEffect} from "react";
import "../styles/navbar.css";

function Navbar(){
    return (
        <>
            <div className="navbar">
                <img src="/DSS_Logo.PNG" alt="DSS Logo"></img>
                <div className="navbar-buttons">
                    <a href="/" className="navbar-link"><button className="home-button">Home</button></a>
                    <a href="about" className="navbar-link"><button className="about-button">About</button></a>
                    <a href="services" className="navbar-link"><button className="services-button">Services</button></a>
                    <a href="our-work" className="navbar-link"><button className="our-work-button">Our Work</button></a>
                    <a href="officers" className="navbar-link"><button className="offciers-button">Officers</button></a>
                    <a href="contact-us" className="navbar-link"><button className="contact-us-button">Contact Us</button></a>
                </div>
                <a href="signup" className="navbar-link"><button className="officer-login">Officer Login</button></a>
            </div>
        </>
    )
}

export default Navbar;