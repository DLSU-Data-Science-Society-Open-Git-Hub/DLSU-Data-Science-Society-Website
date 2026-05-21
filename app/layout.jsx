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

const SITE_URL = "https://your-actual-domain.com"; // ← update this
const LOGO_URL =
  "https://res.cloudinary.com/diiodpdtz/image/upload/v1778167558/DSS_logo_zrwau2.png";
const OG_IMAGE_URL =
  "https://res.cloudinary.com/diiodpdtz/image/upload/v1769156563/DSS_Logo_mpuujv.png"; // use a wide 1200×630 image ideally

export const metadata = {
  // ── Base ──────────────────────────────────────────────────
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DLSU Data Science Society",
    template: "%s | DLSU Data Science Society", // page titles become e.g. "Events | DLSU DSS"
  },
  description:
    "The premier data science student organization at De La Salle University. Join us for hackathons, datathons, workshops, and research opportunities in Manila, Philippines.",

  // ── Canonical ─────────────────────────────────────────────
  alternates: {
    canonical: "/",
  },

  // ── Indexing ──────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },

  // ── Keywords (low value but harmless) ─────────────────────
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

  // ── Authors ───────────────────────────────────────────────
  authors: [{ name: "DLSU Data Science Society", url: SITE_URL }],
  creator: "DLSU Data Science Society",
  publisher: "DLSU Data Science Society",

  // ── Open Graph ────────────────────────────────────────────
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

  // ── Twitter / X Card ──────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    title: "DLSU Data Science Society",
    description:
      "The premier data science student organization at De La Salle University.",
    images: [OG_IMAGE_URL],
  },

  // ── Icons ─────────────────────────────────────────────────
  icons: {
    icon: [{ url: LOGO_URL }],
    apple: [{ url: LOGO_URL }], // iOS home screen icon
  },

  // ── Google Search Console ─────────────────────────────────
  verification: {
    google: "wkTOooceEFlLznIkWPVJJdnNvCf58vjFl_hgKiu8YG0",
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DLSU Data Science Society",
    url: SITE_URL,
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
      <body className={montserrat.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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