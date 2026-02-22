"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";

// Separate component that uses useSearchParams
function OAuthCallbackContent() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const code = params.get("code");
    if (!code) return;

    const login = async () => {
        try {
            const res = await fetch("/api/auth/google-login", {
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
    <div style={{ 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      minHeight: "200px",
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>
      <div style={{
        padding: "20px",
        textAlign: "center",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <p style={{ margin: 0, color: "#333" }}>Signing you in… Please wait.</p>
        <div style={{ 
          marginTop: "15px", 
          width: "30px", 
          height: "30px", 
          border: "3px solid #f3f3f3", 
          borderTop: "3px solid #3498db", 
          borderRadius: "50%", 
          animation: "spin 1s linear infinite",
          marginLeft: "auto",
          marginRight: "auto"
        }} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}

// Main page component with Suspense boundary
export default function OAuthCallback() {
  return (
    <Suspense fallback={
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        minHeight: "200px",
        fontFamily: "system-ui, -apple-system, sans-serif"
      }}>
        <div style={{
          padding: "20px",
          textAlign: "center",
          borderRadius: "8px",
          backgroundColor: "#f9f9f9",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          <p style={{ margin: 0, color: "#333" }}>Loading...</p>
          <div style={{ 
            marginTop: "15px", 
            width: "30px", 
            height: "30px", 
            border: "3px solid #f3f3f3", 
            borderTop: "3px solid #3498db", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite",
            marginLeft: "auto",
            marginRight: "auto"
          }} />
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    }>
      <OAuthCallbackContent />
    </Suspense>
  );
}