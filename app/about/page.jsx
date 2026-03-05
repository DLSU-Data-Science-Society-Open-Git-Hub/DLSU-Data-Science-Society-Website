"use client";

import React from "react";
import "../../src/styles/about.css"

function About(){
    return (
        <>
            <div className="container-about">
                <div className="about-title">
                    <span className="about-title1">ABOUT </span>
                    <span className="about-title2">DSS</span>
                </div>

                <p className="about-description">
                    The DLSU Data Science Society (DSS) is the premier data science organization at De La Salle University. It is dedicated to fostering a strong data science community by connecting students, faculty, and industry professionals. DSS provides opportunities for members to develop their skills, engage in research, and participate in real-world applications of data science. The organization also focuses on making an impact by leveraging data-driven methodologies to address both global and local challenges.
                </p>

                <div className="about-image-background">
                    <img
                        src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155299/aboutus-image_xbeepu.png"
                        className="aboutus-image"
                        alt="About us image"
                    />
                </div>

                <div className="mission-and-vision-container">
                    <div className="mission">
                        <p className="mission-title">Our Mission</p>
                        <h2 className="mission-headline">Building the Data Community of Tomorrow</h2>
                        <div className="mission-body">
                            <div className="mv-bullet">
                                <span className="mv-bullet-icon">✦</span>
                                <div className="mv-bullet-text">
                                    <span className="mv-bullet-label">Build a Powerful Community</span>
                                    Establishing a network of students, faculty, and industry leaders united by data.
                                </div>
                            </div>
                            <div className="mv-bullet">
                                <span className="mv-bullet-icon">✦</span>
                                <div className="mv-bullet-text">
                                    <span className="mv-bullet-label">Empower Skill Development</span>
                                    Equipping members with essential data science knowledge and cutting-edge tools.
                                </div>
                            </div>
                            <div className="mv-bullet">
                                <span className="mv-bullet-icon">✦</span>
                                <div className="mv-bullet-text">
                                    <span className="mv-bullet-label">Drive Social Impact</span>
                                    Applying data-driven methodologies to tackle real-world challenges.
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="vision">
                        <p className="vision-title">Our Vision</p>
                        <h2 className="vision-headline">Data Science Beyond the University</h2>
                        <div className="vision-body">
                            <div className="mv-bullet">
                                <span className="mv-bullet-icon">✦</span>
                                <div className="mv-bullet-text">
                                    <span className="mv-bullet-label">Advocate for Data Science</span>
                                    Advocating the importance of data science in shaping modern society.
                                </div>
                            </div>
                            <div className="mv-bullet">
                                <span className="mv-bullet-icon">✦</span>
                                <div className="mv-bullet-text">
                                    <span className="mv-bullet-label">Empower Diverse Skills</span>
                                    Empower members with diverse skills across different disciplines.
                                </div>
                            </div>
                            <div className="mv-bullet">
                                <span className="mv-bullet-icon">✦</span>
                                <div className="mv-bullet-text">
                                    <span className="mv-bullet-label">Strengthen Our Network</span>
                                    Strengthen its core network of students, professionals, and other academic institutions.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="affiliations">
                    <div className="CCS">
                        <h1 className="affiliations-title">AFFILIATIONS</h1>
                        <div className="CCS-image-description-container">
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155688/CCS-Logo_djndxz.png" className="CCS-logo" alt="CCS logo" />
                            <p className="CCS-description">
                                The College of Computer Studies (CCS) is an educational institution committed to its three-pronged vision of continually sharing knowledge and expertise through teaching, engaging in Computer Science research and Information Technology product development, and rendering service to communities in need.
                            </p>
                        </div>
                        <div className="polygon1"></div>
                        <div className="polygon2"></div>
                        <div className="polygon3"></div>
                    </div>
                    <div className="filler">
                        <div className="polygon1-filler"></div>
                        <div className="polygon2-filler"></div>
                    </div>
                    <div className="ALTDSI">
                        <div className="ALTDSI-image-description-container">
                            <p className="ALTDSI-description">
                                The Dr. Andrew L. Tan Data Science Institute (ALTDSI) is an interdisciplinary research center that leverages data and technology to create positive societal impact. It provides data curation and data-driven solutions that support decision-making in industry, government, and non-government sectors. With expertise across data science, computer science, social sciences, and engineering, ALTDSI develops innovative solutions to address challenges in healthcare, urban planning, transportation, public health, and social justice.
                            </p>
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155542/ALTDSI-Logo_ovrvtt.png" className="ALTDSI-logo" alt="ALTDSI logo" />
                        </div>
                        <div className="polygon4"></div>
                        <div className="polygon5"></div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default About;