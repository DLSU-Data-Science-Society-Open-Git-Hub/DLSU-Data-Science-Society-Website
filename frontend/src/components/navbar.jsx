"use client";

import React, {useState, useEffect} from "react";
import { usePathname, useRouter } from "next/navigation";
import "../styles/navbar.css";
import { useGoogleLogin } from "@react-oauth/google";

function Navbar(){
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const pathname = usePathname();
    const router = useRouter();

    const officerLogin = useGoogleLogin({
        ux_mode: "redirect",
        flow: "auth-code",
        redirect_uri: "http://localhost:3000/oauth-callback",
    });

    const isActive = (path) => pathname === path;

    // Check login status on mount and when pathname changes
    useEffect(() => {
        checkAuthStatus();

        // Listen for login state changes
        window.addEventListener('loginStateChanged', checkAuthStatus);

        return () => {
            window.removeEventListener('loginStateChanged', checkAuthStatus);
        };
    }, [pathname]); // ✅ Add pathname to dependencies

    const checkAuthStatus = async () => {
        try {
            console.log("Checking auth status..."); // Debug log
            const response = await fetch('http://localhost:5000/api/auth/me', {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                console.log("User is logged in:", data); // Debug log
                setIsLoggedIn(true);
                setUserRole(data.user.role);
            } else {
                console.log("User is not logged in"); // Debug log
                setIsLoggedIn(false);
                setUserRole(null);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            setIsLoggedIn(false);
            setUserRole(null);
        }
    };

    const confirmLogout = () => {
        setShowLogoutConfirm(true);
    };

    const handleLogout = async () => {
        try {
            await fetch('http://localhost:5000/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
            
            setIsLoggedIn(false);
            setUserRole(null);
            setShowLogoutConfirm(false);
            
            // Dispatch event to notify other components
            window.dispatchEvent(new Event('loginStateChanged'));
            
            router.push("/");
        } catch (error) {
            console.error('Logout failed:', error);
        }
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