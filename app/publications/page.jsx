// app/publications/page.jsx — SERVER COMPONENT (no "use client")
import PublicationsClient from "./PublicationsClient";

export const metadata = {
    title: "Publications",
    description:
        "Articles, research, and publications from the DLSU Data Science Society.",
};

async function getPublications() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pubs`, {
        next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return res.json();
}

export default async function PublicationsPage() {
    const publicationsData = await getPublications();
    return <PublicationsClient publicationsData={publicationsData} />;
}