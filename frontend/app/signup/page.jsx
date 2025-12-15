"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/signup.css";
import { GoogleLogin } from '@react-oauth/google';

function Signup(){
    return (
        <>
            <div className="signup-outer">
                <div className="signup-container">
                    <h1 className="signup-title">Login</h1>

                    <label className="signup-label" htmlFor="signup-email">Email</label>
                    <input type="email" className="signup-input" id="signup-email" />

                    <label className="signup-label" htmlFor="signup-password">Password</label>
                    <input type="password" className="signup-input" id="signup-password" />

                    <br />

                    <button type="submit" className="signup-login">Login</button>
                    <a className="signup-backBtn-link" href="/"><button className="signup-backBtn">Cancel</button></a>

                    <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center' }}>
                        <GoogleLogin
                            width="280"
                            locale="en"
                            onSuccess={async (credentialResponse) => {
                                try {
                                    const res = await fetch('http://localhost:5173/google-login', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ token: credentialResponse.credential }),
                                    });
                                    const data = await res.json();
                                    if (res.ok) {
                                        console.log("Login Success:", data);
                                        // save token and redirect
                                        localStorage.setItem('token', data.token);
                                        window.location.href = '/'; // TODO: redirect to officer page
                                    } else {
                                        console.error("Login Failed:", data.message);
                                        document.querySelector('.signup-warning').textContent = data.message;
                                    }
                                } catch (err) {
                                    console.error("Error:", err);
                                    document.querySelector('.signup-warning').textContent = "An error occurred during login.";
                                }
                            }}
                            onError={() => {
                                console.log('Login Failed');
                                document.querySelector('.signup-warning').textContent = "Google Login Failed";
                            }}
                        />
                    </div>

                    <p className="signup-warning"></p>
                </div>

                <div className="signup-image-section">
                    <img src="DSS_Signup_Photo.PNG" alt="DSS Signup Photo" />
                </div>
            </div>
        </>
    );
}

export default Signup;
