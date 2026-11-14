"use client";

import React, { useRef, useEffect } from "react";
import "../../src/styles/about.css"
import "../../src/styles/partners.css"

/* ------------------------------------------------------------------
   PARTNER ORGANIZATIONS
   Add one entry per partner once partnerships are finalized.
   - name: used for alt text / accessibility
   - logo: Cloudinary (or any https) image URL
   - url:  optional. If set, the logo links to the partner's website.
   While this array is empty, the Partners section is hidden.
------------------------------------------------------------------- */
const PARTNERS = [
    // {
    //     name: "Partner Organization Name",
    //     logo: "https://res.cloudinary.com/diiodpdtz/image/upload/v0000000000/partner-logo.png",
    //     url: "https://partner-website.com",
    // },
];

function About(){
    const imageRef        = useRef(null);
    const missionRef      = useRef(null);
    const visionRef       = useRef(null);
    const affiliTitleRef  = useRef(null);
    const ccsRef          = useRef(null);
    const altdsiRef       = useRef(null);
    const partnersEyebrowRef = useRef(null);
    const partnersTitleRef   = useRef(null);
    const partnersDividerRef = useRef(null);
    const partnersGridRef    = useRef(null);
    const devEyebrowRef   = useRef(null);
    const devTitleRef     = useRef(null);
    const devDividerRef   = useRef(null);
    const devGroup1Ref    = useRef(null);
    const devGroup2Ref    = useRef(null);

    useEffect(() => {
        const targets = [
            imageRef, missionRef, visionRef,
            affiliTitleRef, ccsRef, altdsiRef,
            partnersEyebrowRef, partnersTitleRef, partnersDividerRef, partnersGridRef,
            devEyebrowRef, devTitleRef, devDividerRef,
            devGroup1Ref, devGroup2Ref,
        ];

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("animate");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        targets.forEach((ref) => {
            if (ref.current) observer.observe(ref.current);
        });

        return () => observer.disconnect();
    }, []);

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

                <div className="about-image-background" ref={imageRef}>
                    <img
                        src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155299/aboutus-image_xbeepu.png"
                        className="aboutus-image"
                        alt="About us image"
                    />
                </div>

                <div className="mission-and-vision-container">
                    <div className="mission" ref={missionRef}>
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

                    <div className="vision" ref={visionRef}>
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
                        <h1 className="affiliations-title" ref={affiliTitleRef}>AFFILIATIONS</h1>
                        <div className="CCS-image-description-container" ref={ccsRef}>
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
                        <div className="ALTDSI-image-description-container" ref={altdsiRef}>
                            <p className="ALTDSI-description">
                                The Dr. Andrew L. Tan Data Science Institute (ALTDSI) is an interdisciplinary research center that leverages data and technology to create positive societal impact. It provides data curation and data-driven solutions that support decision-making in industry, government, and non-government sectors. With expertise across data science, computer science, social sciences, and engineering, ALTDSI develops innovative solutions to address challenges in healthcare, urban planning, transportation, public health, and social justice.
                            </p>
                            <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155542/ALTDSI-Logo_ovrvtt.png" className="ALTDSI-logo" alt="ALTDSI logo" />
                        </div>
                        <div className="polygon4"></div>
                        <div className="polygon5"></div>
                    </div>
                </div>

                {/* PARTNER ORGANIZATIONS — hidden until PARTNERS has entries */}
                {PARTNERS.length > 0 && (
                    <div className="partners-section">
                        <p className="partners-eyebrow" ref={partnersEyebrowRef}>Collaborations</p>
                        <h2 className="partners-title" ref={partnersTitleRef}>Our Partners</h2>
                        <div className="partners-divider" ref={partnersDividerRef}></div>

                        <div className="partners-grid" ref={partnersGridRef}>
                            {PARTNERS.map((partner) => {
                                const logo = (
                                    <img
                                        src={partner.logo}
                                        alt={`${partner.name} logo`}
                                        className="partner-logo"
                                        loading="lazy"
                                    />
                                );

                                return partner.url ? (
                                    <a
                                        key={partner.name}
                                        href={partner.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="partner-item"
                                        title={partner.name}
                                    >
                                        {logo}
                                    </a>
                                ) : (
                                    <div key={partner.name} className="partner-item" title={partner.name}>
                                        {logo}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="developed-by-section">
                    <p className="developed-by-eyebrow" ref={devEyebrowRef}>Credits</p>
                    <h2 className="developed-by-title" ref={devTitleRef}>Developed By</h2>
                    <div className="developed-by-divider" ref={devDividerRef}></div>

                    <div className="developed-by-inner">
                        <div className="dev-group dev-group--leads" ref={devGroup1Ref}>
                            <span className="dev-group-label">Project Heads &amp; Lead Developers</span>
                            <ul className="dev-names-list">
                                <li>Alain Zuriel Marcos</li>
                                <li>Dalrianne Francesca Togado</li>
                            </ul>
                        </div>

                        <div className="dev-group" ref={devGroup2Ref}>
                            <span className="dev-group-label">Developers</span>
                            <ul className="dev-names-list">
                                <li>Rafael Prince Naif E. Alip</li>
                                <li>Nicholas Matthew B. Ramos</li>
                                <li>Yuan Miguel A. Panlilio</li>
                                <li>Patrick Kyle W. Ang Ngo Ching</li>
                                <li>Ryu Kisen P. Unisan</li>
                                <li>Lance Krystofer A. Galicia</li>
                                <li>Ramuel Sean M. Cordero</li>
                                <li>Andre Benedict M. Chu</li>
                                <li>Derrick M. Valdellon</li>
                                <li>Gerardo Miguel P. Velasquez</li>
                                <li>Renee Angeli J. Guerra</li>
                                <li>Laura Mae D. Guerrero</li>
                                <li>John Kirbie G. Mendoza</li>
                                <li>Anja Gabrielle N. Gonzales</li>
                                <li>Darryl Ty</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default About;