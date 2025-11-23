- INSTRUCTIONS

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