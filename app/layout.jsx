import Navbar from "../src/components/navbar.jsx";
import Footer from "../src/components/footer.jsx";
import "../src/styles/app.css";
import GoogleProvider from "../src/providers/google-provider";
import {Montserrat} from "next/font/google";

const montserrat = Montserrat({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    display: "swap"
});

export const metadata = {
    title: "Data Science Society - DLSU",
    icons: {
        icon: "/images/DSS_favicon.PNG"
    }
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={montserrat.className}>
                <GoogleProvider>
                    <div className="app">
                        <Navbar />
                        {children}
                        <Footer />
                    </div>
                </GoogleProvider>
            </body>
        </html>
    );
}
