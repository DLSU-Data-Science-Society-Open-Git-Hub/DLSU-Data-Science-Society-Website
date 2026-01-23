"use client";

import React, {useState, useEffect} from "react";
import { usePathname, useRouter } from "next/navigation";
import "../styles/navbar.css";
import { useGoogleLogin } from "@react-oauth/google";

function Navbar(){
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const officerLogin = useGoogleLogin({
        ux_mode: "redirect",
        flow: "auth-code",
        redirect_uri: "http://localhost:3000/oauth-callback",
    });

    const isActive = (path) => pathname === path;

    // Check login status on mount and listen for changes
    useEffect(() => {
        const checkLoginStatus = () => {
            const token = localStorage.getItem("token");
            setIsLoggedIn(!!token);
        };

        // Check on mount
        checkLoginStatus();

        // Listen for login state changes
        window.addEventListener('loginStateChanged', checkLoginStatus);
        
        // Also listen for storage changes
        window.addEventListener('storage', checkLoginStatus);

        return () => {
            window.removeEventListener('loginStateChanged', checkLoginStatus);
            window.removeEventListener('storage', checkLoginStatus);
        };
    }, []);

    const confirmLogout = () => {
        setShowLogoutConfirm(true);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        setShowLogoutConfirm(false);
        // Dispatch event to notify other components
        window.dispatchEvent(new Event('loginStateChanged'));
        router.push("/");
    };

    const cancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    const handleAdminClick = () => {
        router.push("/admin");
    };

    return (
        <>
            <div className="navbar">
                <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769156563/DSS_Logo_mpuujv.png" alt="DSS Logo"></img>
                <div className="navbar-buttons">
                    <a href="/" className={`navbar-link ${isActive("/") ? "active" : ""}`}><button className="home-button">Home</button></a>
                    <a href="/about" className={`navbar-link ${isActive("/about") ? "active" : ""}`}><button className="about-button">About</button></a>
                    <a href="/services" className={`navbar-link ${isActive("/services") ? "active" : ""}`}><button className="services-button">Services</button></a>
                    <a href="/our-work" className={`navbar-link ${isActive("/our-work") ? "active" : ""}`}><button className="our-work-button">Our Work</button></a>
                    <a href="/officers" className={`navbar-link ${isActive("/officers") ? "active" : ""}`}><button className="offciers-button">Officers</button></a>
                    <a href="/contact-us" className={`navbar-link ${isActive("/contact-us") ? "active" : ""}`}><button className="contact-us-button">Contact Us</button></a>
                </div>
                <div className="auth-buttons">
                    {isLoggedIn ? (
                        <>
                            <button className="admin-button" onClick={handleAdminClick}>Admin Page</button>
                            <button className="logout-button" onClick={confirmLogout}>Logout</button>
                        </>
                    ) : (
                        <button className="officer-login" onClick={() => officerLogin()}>Admin Login</button>
                    )}
                </div>
            </div>

            {/* Logout Confirmation Popup */}
            {showLogoutConfirm && (
                <div className="logout-confirmation-overlay">
                    <div className="logout-confirmation-popup">
                        <h3>Confirm Logout</h3>
                        <p>Are you sure you want to logout?</p>
                        <div className="confirmation-buttons">
                            <button className="confirm-yes" onClick={handleLogout}>Yes</button>
                            <button className="confirm-no" onClick={cancelLogout}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Navbar;