"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function OAuthCallback() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const code = params.get("code");
    if (!code) return;

    const login = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/auth/google-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
                credentials: 'include',
            });

            const data = await res.json();

            if (res.ok) {
                // Dispatch event to notify other components (like navbar)
                window.dispatchEvent(new Event('loginStateChanged'));
                
                // Then redirect
                router.push("/admin");
            } else {
                alert("Login failed: " + data.message);
                router.push("/");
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