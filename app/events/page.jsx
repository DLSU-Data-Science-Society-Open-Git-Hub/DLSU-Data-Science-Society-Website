// app/events/page.jsx — SERVER COMPONENT (no "use client")
import EventsClient from "./EventsClient";

export const metadata = {
    title: "Events",
    description:
        "Hackathons, datathons, workshops, and other events organized by the DLSU Data Science Society.",
};

async function getEvents() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`, {
        next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return res.json();
}

export default async function EventsPage() {
    const eventsData = await getEvents();
    return <EventsClient eventsData={eventsData} />;
}