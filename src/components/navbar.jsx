"use client";

import React, {useState, useEffect} from "react";
import { usePathname, useRouter } from "next/navigation";
import "../styles/navbar.css";
import { useGoogleLogin } from "@react-oauth/google";

function Navbar(){
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const officerLogin = useGoogleLogin({
        ux_mode: "redirect",
        flow: "auth-code",
        redirect_uri: `${process.env.NEXT_PUBLIC_API_URL}/oauth-callback`,
    });

    // Highlights the tab for the exact path AND its sub-pages
    // (e.g. /publications/123 keeps "Publications" active)
    const isActive = (path) =>
        path === "/"
            ? pathname === "/"
            : pathname === path || pathname.startsWith(path + "/");

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    // Check login status on mount and when pathname changes
    useEffect(() => {
        checkAuthStatus();

        // Listen for login state changes
        window.addEventListener('loginStateChanged', checkAuthStatus);

        return () => {
            window.removeEventListener('loginStateChanged', checkAuthStatus);
        };
    }, [pathname]);

    const checkAuthStatus = async () => {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                setIsLoggedIn(true);
                setUserRole(data.user.role);
            } else {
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
            await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
            
            setIsLoggedIn(false);
            setUserRole(null);
            setShowLogoutConfirm(false);
            
            // Dispatch event to notify other components
            window.dispatchEvent(new Event('loginStateChanged'));
            
            router.push("/");
            closeMobileMenu();
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const cancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    const handleAdminClick = () => {
        router.push("/admin");
        closeMobileMenu();
    };

    return (
        <>
            <div className="navbar">
                <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769156563/DSS_Logo_mpuujv.png" alt="DSS Logo"></img>
                
                <div className={`navbar-menu ${isMobileMenuOpen ? "open" : ""}`}>
                    <div className="navbar-buttons">
                        <a href="/" className={`navbar-link ${isActive("/") ? "active" : ""}`} onClick={closeMobileMenu}><button className="home-button">Home</button></a>
                        <a href="/about" className={`navbar-link ${isActive("/about") ? "active" : ""}`} onClick={closeMobileMenu}><button className="about-button">About</button></a>
                        <a href="/services" className={`navbar-link ${isActive("/services") ? "active" : ""}`} onClick={closeMobileMenu}><button className="services-button">Services</button></a>
                        <a href="/events" className={`navbar-link ${isActive("/events") ? "active" : ""}`} onClick={closeMobileMenu}><button className="events-button">Events</button></a>
                        <a href="/publications" className={`navbar-link ${isActive("/publications") ? "active" : ""}`} onClick={closeMobileMenu}><button className="publications-button">Publications</button></a>
                        <a href="/officers" className={`navbar-link ${isActive("/officers") ? "active" : ""}`} onClick={closeMobileMenu}><button className="officers-button">Officers</button></a>
                        <a href="/contact-us" className={`navbar-link ${isActive("/contact-us") ? "active" : ""}`} onClick={closeMobileMenu}><button className="contact-us-button">Contact Us</button></a>
                    </div>
                    <div className="auth-buttons">
                        {isLoggedIn ? (
                            <>
                                <button className="admin-button" onClick={handleAdminClick}>Admin Page</button>
                                <button className="logout-button" onClick={confirmLogout}>Logout</button>
                            </>
                        ) : (
                            <button className="officer-login" onClick={() => { officerLogin(); closeMobileMenu(); }}>Admin Login</button>
                        )}
                    </div>
                </div>

                <div className={`hamburger ${isMobileMenuOpen ? "open" : ""}`} onClick={toggleMobileMenu}>
                    <span className="bar"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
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