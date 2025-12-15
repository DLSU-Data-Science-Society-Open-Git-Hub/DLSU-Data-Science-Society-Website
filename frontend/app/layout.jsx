import Navbar from "../src/components/navbar.jsx";
import "../src/styles/app.css";
import { GoogleOAuthProvider } from '@react-oauth/google';

// import Monserat font, since it is the main font of DSS.
import {Montserrat} from "next/font/google";

const montserrat = Montserrat({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata = {
    title: "DSS Website"
};

export default function RootLayout({children}) {
    return (
        <html lang="en">
            <body className={montserrat.className}>
                <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
                    <div className="app">
                        <Navbar />
                        {children}
                    </div>
                </GoogleOAuthProvider>
            </body>
        </html>
    );
}