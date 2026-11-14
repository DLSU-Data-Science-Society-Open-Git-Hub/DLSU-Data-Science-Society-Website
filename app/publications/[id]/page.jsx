// app/publications/[id]/page.jsx — SERVER COMPONENT
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import connectDB from "@/lib/database";
import Pubs from "@/models/Pubs";
import { isValidObjectId } from "@/lib/sanitize";
import ShareButtons from "./ShareButtons";
import "../../../src/styles/publication-detail.css";

// Always render fresh so newly added/edited publications show immediately.
export const dynamic = "force-dynamic";

// Stored text is HTML-escaped by sanitizeString() on the API side.
// React already escapes on render, so decode it back for display.
const decodeEntities = (str = "") =>
    str
        .replace(/&#x2F;/g, "/")
        .replace(/&#x27;/g, "'")
        .replace(/&#x60;/g, "`")
        .replace(/&#x3D;/g, "=")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");

const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    });
};

// cache() so generateMetadata and the page share ONE query per request.
const getPublication = cache(async (id) => {
    if (!isValidObjectId(id)) return null;

    await connectDB();
    const pub = await Pubs.findById(id).lean();
    if (!pub) return null;

    return JSON.parse(JSON.stringify(pub));
});

// Other publications for the sidebar
async function getLatestPublications(excludeId) {
    try {
        await connectDB();
        const pubs = await Pubs.find({ _id: { $ne: excludeId } })
            .sort({ postedAt: -1 })
            .limit(4)
            .select("title image postedAt")
            .lean();
        return JSON.parse(JSON.stringify(pubs));
    } catch (err) {
        console.error("Failed to load latest publications:", err);
        return [];
    }
}

export async function generateMetadata({ params }) {
    const { id } = await params;
    const pub = await getPublication(id).catch(() => null);

    if (!pub) return { title: "Publication Not Found" };

    const title = decodeEntities(pub.title);
    const description = decodeEntities(pub.description || "").slice(0, 200);
    const path = `/publications/${id}`;
    const images = pub.image
        ? [{ url: pub.image, alt: title }]
        : undefined;

    return {
        title,
        description,
        // Without this the layout's canonical "/" is inherited
        alternates: { canonical: path },
        openGraph: {
            type: "article",
            url: path,
            siteName: "DLSU Data Science Society",
            title,
            description,
            publishedTime: pub.postedAt,
            authors: [decodeEntities(pub.postedBy || "")],
            images,
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: pub.image ? [pub.image] : undefined,
        },
    };
}

export default async function PublicationDetailPage({ params }) {
    const { id } = await params;
    const pub = await getPublication(id);

    if (!pub) notFound();

    const latest = await getLatestPublications(id);
    const title = decodeEntities(pub.title);
    const paragraphs = decodeEntities(pub.description || "")
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);

    return (
        <div className="pub-detail-page">
            <Link href="/publications" className="pub-detail-back">
                <span aria-hidden="true">←</span> Back to Publications
            </Link>

            <div className="pub-detail-layout">
                {/* ───────── MAIN ARTICLE ───────── */}
                <article className="pub-article">
                    <p className="pub-article-eyebrow">DSS Publication</p>
                    <h1 className="pub-article-title">{title}</h1>

                    <p className="pub-article-meta">
                        <span>{formatDate(pub.postedAt)}</span>
                        <span className="pub-article-dot" aria-hidden="true">•</span>
                        <span>{decodeEntities(pub.postedBy)}</span>
                    </p>

                    <hr className="pub-article-rule" />

                    {pub.image && (
                        <figure className="pub-article-figure">
                            <img
                                src={pub.image}
                                alt={title}
                                className="pub-article-image"
                            />
                        </figure>
                    )}

                    <div className="pub-article-body">
                        {paragraphs.map((text, i) => (
                            <p key={i}>{text}</p>
                        ))}
                    </div>

                    {pub.link && (
                        <div className="pub-article-actions">
                            <a
                                href={pub.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pub-article-original-btn"
                            >
                                View Original Post
                            </a>
                        </div>
                    )}
                </article>

                {/* ───────── SIDEBAR ───────── */}
                <aside className="pub-sidebar">
                    <div className="pub-side-card">
                        <h2 className="pub-side-heading">Share This Story</h2>
                        <ShareButtons title={title} shareUrl={pub.link} />
                    </div>

                    {latest.length > 0 && (
                        <div className="pub-side-card">
                            <h2 className="pub-side-heading">Latest Publications</h2>

                            <div className="pub-side-list">
                                {latest.map((item) => (
                                    <Link
                                        key={item._id}
                                        href={`/publications/${item._id}`}
                                        className="pub-side-item"
                                    >
                                        <img
                                            src={item.image}
                                            alt=""
                                            className="pub-side-thumb"
                                            loading="lazy"
                                        />
                                        <div className="pub-side-text">
                                            <p className="pub-side-title">
                                                {decodeEntities(item.title)}
                                            </p>
                                            <p className="pub-side-date">
                                                {formatDate(item.postedAt)}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            <Link href="/publications" className="pub-side-all">
                                See all publications →
                            </Link>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}