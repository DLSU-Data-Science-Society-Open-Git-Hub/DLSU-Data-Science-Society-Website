"use client";

import React, {useState, useEffect} from "react";
import "../../src/styles/officers.css"

function Officers(){

    const data_assocs = ["Name 1", "Name 2", "Name 3"];
    const events_assocs = ["Name 1", "Name 2", "Name 3"];
    const exrel_assocs = ["Name 1", "Name 2", "Name 3"];    
    const marketing_assocs = ["Name 1", "Name 2", "Name 3"];
    const humanres_assocs = ["Name 1", "Name 2", "Name 3"];


    return (
        <>
            <div className="container-officers">
                <div className="officers-header">
                    <h1>DSS OFFICERS</h1>
                    <p>Meet the the officers behind the DLSU Data Science Society (DSS), "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                        Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. 
                        Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. 
                        Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."</p>
                </div>

                <div className="core-exec-cards">
                    <h2 className="core-exec-title">Core Executive Board</h2>
                    <div className="officer-cards">
                        <div className="card-section">
                            <div className="officer-image">
                                <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769155622/BulletFernandez_ytry4p.jpg" alt="Officer Photo" />
                            </div>
                            <h3 className="officer-name">Bullet Andre Fernandez</h3>
                            <p className="officer-position">Vice President</p>
                            <p className="officer-quote">Quote / greeting / introductory info</p>
                        </div> 

                        <div className="card-section">
                            <div className="officer-image">
                                <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158280/SantosQuintyPic_rdcvaj.jpg" alt="Officer Photo" />
                            </div>
                            <h3 className="officer-name">Quinty Santos</h3>
                            <p className="officer-position">President</p>
                            <p className="officer-quote">Quote / greeting / introductory info</p>
                        </div> 

                        <div className="card-section">
                            <div className="officer-image">
                                <img src="https://res.cloudinary.com/diiodpdtz/image/upload/v1769158205/Meia_xcwp1n.jpg" alt="Officer 3 Photo" />
                            </div>
                            <h3 className="officer-name">Meia Richelle</h3>
                            <p className="officer-position">Secretary</p>
                            <p className="officer-quote">Quote / greeting / introductory info</p>
                        </div> 
                    </div>

                </div>

                <div className="data-research-section">
                    <h2 className="data-research-title">Data and Research Committee</h2>
                    <div className="officer-cards">
                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                    </div>

                    <div className="associates-section">
                        <h3 className="assocs"> Associates</h3>
                        {/** Display as grid in css */}
                        <div className="assocs-list">
                            {data_assocs.map((assoc, index) => (
                                <p key={index} className="assoc-name">{assoc}</p>
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className="events-acts-section">
                    <h2 className="events-acts-title">Events and Activities Committee</h2>
                    <div className="officer-cards">
                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                    </div>

                    <div className="associates-section">
                        <h3 className="assocs"> Associates</h3>
                        {/** Display as grid in css */}
                        <div className="assocs-list">
                            {events_assocs.map((assoc, index) => (
                                <p key={index} className="assoc-name">{assoc}</p>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="external-relations-section">
                    <h2 className="external-relations-title">External Relations Committee</h2>
                    <div className="officer-cards">
                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                    </div>

                    <div className="associates-section">
                        <h3 className="assocs"> Associates</h3>
                        {/** Display as grid in css */}
                        <div className="assocs-list">
                            {exrel_assocs.map((assoc, index) => (
                                <p key={index} className="assoc-name">{assoc}</p>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="marketing-section">
                    <h2 className="marketing-title">Marketing Committee</h2>
                    <div className="officer-cards">
                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>

                    </div>

                    <div className="associates-section">
                        <h3 className="assocs"> Associates</h3>
                        {/** Display as grid in css */}
                        <div className="assocs-list">
                            {marketing_assocs.map((assoc, index) => (
                                <p key={index} className="assoc-name">{assoc}</p>
                            ))}
                        </div>
                    </div>
                </div>


                <div className="human-resources-section">
                    <h2 className="human-resources-title">Human Resources Committee</h2>
                    <div className="officer-cards">
                        <div className="card-section">
                            <div className="officer-image">
                                {/* Placeholder for image */}
                            </div>
                            <h3 className="officer-name">Jane Doe</h3>
                            <p className="officer-position">Position</p>
                        </div>
                    </div>

                    <div className="associates-section">
                        <h3 className="assocs"> Associates</h3>
                        {/** Display as grid in css */}
                        <div className="assocs-list">
                            {humanres_assocs.map((assoc, index) => (
                                <p key={index} className="assoc-name">{assoc}</p>
                            ))}
                        </div>
                    </div>
                </div>
            
            </div>
        </>
    );
}

export default Officers;