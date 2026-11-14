import "../styles/footer.css";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-top">
                <div className="footer-brand">
                    <img
                        src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769156617/DSS_Logo_Footer_trr1g4.png"
                        alt="DLSU Data Science Society Logo"
                        className="footer-logo"
                    />
                </div>

                <div className="footer-links">
                    <div>
                        <a href="/">Home</a>
                        <a href="/about">About</a>
                        <a href="/services">Services</a>
                    </div>
                    <div>
                        <a href="/events">Events</a>
                        <a href="/publications">Publications</a>
                    </div>
                    <div>
                        <a href="/officers">Officers</a>
                        <a href="/contact-us">Contact Us</a>
                    </div>
                </div>
            </div>

            <hr className="footer-divider" />

            <div className="footer-bottom">
                <div className="footer-socials">
                    <a href="https://www.instagram.com/dlsudss/" target="_blank" rel="noopener noreferrer">
                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158113/instagram_uiylrj.png" alt="Instagram" />
                    </a>
                    <a href="https://www.facebook.com/dlsudss" target="_blank" rel="noopener noreferrer">
                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158003/facebook_xqszhh.png" alt="Facebook" />
                    </a>
                    <a href="https://ph.linkedin.com/company/dlsu-data-science-society" target="_blank" rel="noopener noreferrer">
                        <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158143/linkedin_k1uode.png" alt="LinkedIn" />
                    </a>
                </div>

                <p className="footer-copy">
                    © DLSU Data Science Society 2026. All rights reserved.
                </p>
            </div>
        </footer>
    );
}