"use client";

import React, { useState, useEffect, useRef } from "react";
import "../../src/styles/services.css"

function Services(){
    const analysisCardRef = useRef(null);
    const visualizationCardRef = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("animate");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.2, rootMargin: "0px 0px -50px 0px" }
        );

        if (analysisCardRef.current) {
            observer.observe(analysisCardRef.current);
        }
        if (visualizationCardRef.current) {
            observer.observe(visualizationCardRef.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <>
            <div className="container-services">
                <h1 className="page-title"> 
                    <span className="page-title-1">OUR </span>
                    <span className="page-title-2">SERVICES </span>
                </h1>

                <div className="services-section">
                    <p className="services-description">
                        The DLSU Data Science Society (DSS) is led by a team of forward-thinking data enthusiasts. 
                        Our officers manage our diverse service offerings with a focus on precision, collaboration, and innovation. 
                        Explore our services below and see how our team can help you unlock the power of your data.
                    </p>
                </div>

                <div className="services-cards">
                    <div className="analysis-card" ref={analysisCardRef}>
                        <div className="analysis-icon"></div>
                        <h2 className="analysis-title">Data Analysis</h2>
                        <p className="analysis-description">
                            We provide comprehensive data analysis services to help you make informed decisions based on your data.
                            Our team uses cutting-edge statistical methods and machine learning algorithms to extract meaningful insights.
                        </p>
                        <div className="service-badge">Advanced Analytics</div>
                    </div>
    
                    <div className="visualization-card" ref={visualizationCardRef}>
                        <div className="visualization-icon"></div>
                        <h2 className="visualization-title">Data Visualization</h2>
                        <p className="visualization-description">
                            Transform your data into compelling visual stories with our visualization tools.
                            We create interactive dashboards and stunning graphics that make complex data easy to understand.
                        </p>
                        <div className="service-badge">Interactive Dashboards</div>
                    </div>  
                </div>

                <a href="/contact-us">
                    <button type="button" className="request-btn">
                        Request for Service
                    </button>
                </a>
            </div>
        </>
    );
}

export default Services;