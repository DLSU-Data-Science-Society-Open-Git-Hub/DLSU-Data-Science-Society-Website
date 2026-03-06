// app/our-work/page.jsx — SERVER COMPONENT (no "use client")
import WorkClient from "./WorkClient";

async function getEvents() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`, {
        next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return res.json();
}

async function getPublications() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pubs`, {
        next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return res.json();
}

export default async function WorkPage() {
    const [eventsData, publicationsData] = await Promise.all([
        getEvents(),
        getPublications()
    ]);

    return <WorkClient eventsData={eventsData} publicationsData={publicationsData} />;
}