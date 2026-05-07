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
        icon: [
            { url: "https://res.cloudinary.com/diiodpdtz/image/upload/v1778167558/DSS_logo_zrwau2.png" }
        ]
    },
    description: "DLSU Data Science Society - the premier data science organization at De La Salle University",
    verification: {
        google: "wkTOooceEFlLznIkWPVJJdnNvCf58vjFl_hgKiu8YG0"
    },
    keywords: ["DLSU DSS", "dlsu dss", "Data Science Society", "data science society", "De La Salle University DSS", "DLSU data science", "DSS website", "dss website"],
    siteName: "DLSU Data Science Society"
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
