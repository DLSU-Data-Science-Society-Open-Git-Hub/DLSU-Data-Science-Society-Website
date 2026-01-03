"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function OAuthCallback() {
  const params = useSearchParams();

  useEffect(() => {
    const code = params.get("code"); // Get the "code" query param from Google redirect
    if (!code) return;

    const login = async () => {
        try {
            // Send the code to your backend to exchange for ID token and create your app token
            const res = await fetch("http://localhost:5000/google-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
            });

            const data = await res.json();

            if (res.ok) {
            // Store your app-specific token in localStorage
                localStorage.setItem("token", data.token);

            // Redirect the user to /admin after successful login
                window.location.href = "/admin";
            } else {
                alert("Login failed: " + data.message);
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred during login. Please try again.");
        }
    };

    login();
  }, [params]);

  return (
        <div style={{ display: "flex", justifyContent: "center", marginTop: "50px" }}>
            <p>Signing you in… Please wait.</p>
        </div>
  );
}
