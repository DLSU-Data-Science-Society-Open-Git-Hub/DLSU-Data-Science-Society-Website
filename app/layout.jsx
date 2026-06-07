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

const SITE_URL = "https://dlsu-dss.vercel.app/";
const OG_IMAGE_URL =
  "https://res.cloudinary.com/diiodpdtz/image/upload/v1769156563/DSS_Logo_mpuujv.png";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DLSU Data Science Society",
    template: "%s | DLSU Data Science Society",
  },
  description:
    "The premier data science student organization at De La Salle University. Join us for hackathons, datathons, workshops, and research opportunities in Manila, Philippines.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  keywords: [
    "DLSU DSS",
    "Data Science Society",
    "De La Salle University data science",
    "DLSU student organization",
    "data science Philippines",
    "hackathon Manila",
    "datathon",
    "data science workshops",
  ],
  authors: [{ name: "DLSU Data Science Society", url: SITE_URL }],
  creator: "DLSU Data Science Society",
  publisher: "DLSU Data Science Society",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "DLSU Data Science Society",
    title: "DLSU Data Science Society",
    description:
      "The premier data science student organization at De La Salle University.",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "DLSU Data Science Society",
      },
    ],
    locale: "en_PH",
  },
  twitter: {
    card: "summary_large_image",
    title: "DLSU Data Science Society",
    description:
      "The premier data science student organization at De La Salle University.",
    images: [OG_IMAGE_URL],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: [{ url: "/favicon.png" }],
  },
  verification: {
    google: "wkTOooceEFlLznIkWPVJJdnNvCf58vjFl_hgKiu8YG0",
  },
};

export default function RootLayout({ children }) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DLSU Data Science Society",
    url: SITE_URL,
    logo: `${SITE_URL}favicon.ico`,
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

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DLSU Data Science Society",
    alternateName: "DLSU DSS",
    url: SITE_URL,
  };

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta property="og:site_name" content="DLSU Data Science Society" />
      </head>
      <body className={montserrat.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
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