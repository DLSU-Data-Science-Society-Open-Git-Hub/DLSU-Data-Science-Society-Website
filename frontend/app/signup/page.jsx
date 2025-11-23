"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/signup.css";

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
