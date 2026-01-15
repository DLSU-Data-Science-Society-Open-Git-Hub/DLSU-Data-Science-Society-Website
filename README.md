- INSTRUCTIONS TO RUN THE CODE (Step by Step)

1. # Clone the repository
git clone https://github.com/Notebook24/DSS-Official-Website-Repository
cd DSS-Official-Website-Repository

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install

2. # Run the frontend on your localhost:3000
cd ../frontend
npm run dev

3. # Go to index.js in backend folder and run it in VS Code
   # If you are only using cmd:
   cd ../backend
   npm start

4. # Go to /localhost:3000 on your browser to visit the website


- NOTES

1. We are using Next JS alongside React JS for routing between subpages

2.  If you ar enot familar with Next JS, ist is very simialr to React naman, basta lagay nyu lang sa taas ng code "use client"; if gagamit kayo ng react syntax like useState and useEffect.

Example:

"use client";

import React, {useState, useEffect} from "react";
import "../src/styles/home.css";

function Home(){...}

3. Every subpage is in its own folder, do not change that as the name of the folder will determine its route (Ex: about subpage is when link is /about, because it is in folder name about)

4. You will put the HTML code inside the page.jsx file. Do not change the name of these files.

5. There is no need for SSR anymore since Next JS offers automatic routing na since it bases it on our folder structure