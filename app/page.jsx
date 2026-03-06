// app/page.jsx — SERVER COMPONENT (no "use client")
import HomeClient from "./HomeClient";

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

async function getUsers() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users`, {
        next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return res.json();
}

export default async function HomePage() {
    const [eventsData, publicationsData, usersData] = await Promise.all([
        getEvents(),
        getPublications(),
        getUsers()
    ]);

    const coreRoles = ['president', 'vice president', 'secretary'];
    const coreOfficers = usersData.filter(user =>
        coreRoles.includes(user.role?.toLowerCase())
    );

    return (
        <HomeClient
            eventsData={eventsData}
            publicationsData={publicationsData}
            coreOfficers={coreOfficers}
        />
    );
}