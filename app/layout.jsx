import Navbar from "../src/components/navbar.jsx";
import Footer from "../src/components/footer.jsx";
import "../src/styles/app.css";
import GoogleProvider from "../src/providers/google-provider";
import { Montserrat } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const LOGO_URL =
  "https://res.cloudinary.com/diiodpdtz/image/upload/v1778167558/DSS_logo_zrwau2.png";
const OG_IMAGE_URL =
  "https://res.cloudinary.com/diiodpdtz/image/upload/v1769156563/DSS_Logo_mpuujv.png";

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DLSU Data Science Society",
    url: "https://dlsu-dss.vercel.app/",
    logo: LOGO_URL,
    description:
      "The premier data science student organization at De La Salle University, Manila, Philippines.",
    foundingDate: "2020",
    address: {
      "@type": "PostalAddress",
      streetAddress: "2401 Taft Avenue",
      addressLocality: "Manila",
      addressRegion: "NCR",
      postalCode: "1004",
      addressCountry: "PH",
    },
    sameAs: [
      "https://www.facebook.com/dlsudss",
      "https://ph.linkedin.com/company/dlsu-data-science-society",
      "https://www.instagram.com/dlsudss/",
    ],
  };

  return (
    <html lang="en">
      <head>
        {/* Icons */}
        <link rel="icon" href={LOGO_URL} />
        <link rel="apple-touch-icon" href={LOGO_URL} />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://dlsu-dss.vercel.app/" />
        <meta property="og:site_name" content="DLSU Data Science Society" />
        <meta property="og:title" content="DLSU Data Science Society" />
        <meta
          property="og:description"
          content="The premier data science student organization at De La Salle University."
        />
        <meta property="og:image" content={OG_IMAGE_URL} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="DLSU Data Science Society" />
        <meta property="og:locale" content="en_PH" />

        {/* Twitter / X Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="DLSU Data Science Society" />
        <meta
          name="twitter:description"
          content="The premier data science student organization at De La Salle University."
        />
        <meta name="twitter:image" content={OG_IMAGE_URL} />

        {/* Keywords */}
        <meta
          name="keywords"
          content="DLSU DSS,dlsu dss,Data Science Society,De La Salle University data science,DLSU student organization,data science Philippines,hackathon Manila,datathon,data science workshops, dss dlsu, DSS DLSU"
        />

        {/* Google Search Console */}
        <meta
          name="google-site-verification"
          content="wkTOooceEFlLznIkWPVJJdnNvCf58vjFl_hgKiu8YG0"
        />

        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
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