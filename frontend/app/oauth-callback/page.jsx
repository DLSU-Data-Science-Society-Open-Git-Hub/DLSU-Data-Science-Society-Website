"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function OAuthCallback() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const code = params.get("code"); // Get the "code" query param from Google redirect
    if (!code) return;

    const login = async () => {
        try {
            // Send the code to your backend to exchange for ID token
            const res = await fetch("http://localhost:5000/google-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
                credentials: 'include', // Important: This allows cookies to be set
            });

            const data = await res.json();

            if (res.ok) {
                // No need to store token in localStorage - it's in the HTTP-only cookie
                // Just redirect to admin page
                router.push("/admin");
            } else {
                alert("Login failed: " + data.message);
                router.push("/"); // Redirect to home on failure
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred during login. Please try again.");
            router.push("/");
        }
    };

    login();
  }, [params, router]);

  return (
        <div style={{ display: "flex", justifyContent: "center", marginTop: "50px" }}>
            <p>Signing you in… Please wait.</p>
        </div>
  );
}