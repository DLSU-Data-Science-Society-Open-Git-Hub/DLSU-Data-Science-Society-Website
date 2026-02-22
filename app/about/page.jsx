"use client";

import React, {useState, useEffect} from "react";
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
                    <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155299/aboutus-image_xbeepu.png" className="aboutus-image" alt="About us image"></img>
                </div>

                <div className="mission-and-vision-container">
                    <div className="mission">
                        <h1 className="mission-title">MISSION</h1>
                        <p className="mission-body">
                            DLSU DSS is committed to:
                            <br/><br/>
                            <strong>&bull;</strong> Building a Powerful and Strong Data Community: Establishing a network of students, faculty, and industry leaders.
                            <br/><br/>
                            <strong>&bull;</strong> Empowering Skill Development: Equipping members with essential data science knowledge and tools.
                            <br/><br/>
                            <strong>&bull;</strong> Driving Social Impact: Applying valid data-driven methodologies to tackle real-world challenges.
                        </p>
                    </div>
                    <div className="vision">
                        <h1 className="vision-title">VISION</h1>
                        <p className="vision-body">
                            DLSU Data Science Society aims to make significant contribution to the growth of data science beyond the university. The organization aims to:
                            <br/><br/>
                            <strong>&bull;</strong> Advocate for the importance of data science in modern society.
                            <br/><br/>
                            <strong>&bull;</strong> Empower members with diverse skills across different disciplines.
                            <br/><br/>
                            <strong>&bull;</strong> Strengthen its core network of students, professionals, and other academic institutions.
                        </p>
                    </div>
                </div>

                <div className="affiliations">
                    <div className="CCS">
                        <h1 className="affiliations-title">AFFILIATIONS</h1>
                        <div className="CCS-image-description-container">
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155688/CCS-Logo_djndxz.png" className="CCS-logo" alt="CCS logo"></img>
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
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155542/ALTDSI-Logo_ovrvtt.png" className="ALTDSI-logo" alt="ALTDSI logo"></img>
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