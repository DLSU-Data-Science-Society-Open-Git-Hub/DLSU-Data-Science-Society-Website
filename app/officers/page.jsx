// app/officers/page.jsx — SERVER COMPONENT (no "use client")
import OfficersClient from "./OfficersClient";

async function getUsers() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users`, {
        next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return res.json();
}

export default async function OfficersPage() {
    const users = await getUsers();

    return <OfficersClient users={users} />;
}