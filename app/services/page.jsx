"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/services.css"

function Services(){
    return (
        <>
            <div className="container-services">
                <h1 className="page-title"> 
                    <span className="page-title-1">OUR </span>
                    <span className="page-title-2">SERVICES </span>
                </h1>

                <div className="services-section">
                    {/*Sample AI-generated description. Change this later on*/}
                    <p className="services-description">
                        The DLSU Data Science Society (DSS) is led by a team of forward-thinking data enthusiasts. 
                        Our officers manage our diverse service offerings with a focus on precision, collaboration, and innovation. 
                        Explore our services below and see how our team can help you unlock the power of your data.
                    </p>
                </div>

                <div className="services-cards">
                    <div className="analysis-card">
                        <div className="analysis-icon"></div>
                        <h2 className="analysis-title">Data Analysis</h2>
                        <p className="analysis-description">
                            We provide comprehensive data analysis services to help you make informed decisions based on your data.
                        </p>
                    </div>
    
                    <div className="visualization-card">
                        <div className="visualization-icon"></div>
                        <h2 className="visualization-title">Data Visualization</h2>
                        <p className="visualization-description">
                            Transform your data into compelling visual stories with our visualization tools.
                        </p>
                    </div>  
                </div>

                <a href="/contact-us"><button type="button" className="request-btn">
                    Request for Service
                </button></a>
                
            </div>
        </>
    );
}

export default Services;