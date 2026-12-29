'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { blogService } from '@/services/blogService';
import { categoryLabel } from '@/lib/blogCategories';
import { photoSources } from '@/lib/photoSources';
import HomeSection, { HomeSectionError, HomeSectionSkeleton } from '@/components/molecules/HomeSection';

function Meta({ post }) {
    const date = new Date(post.publishedAt);
    return (
        <p className="text-neutral-700">
            <time dateTime={date.toISOString()}>
                {date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
            </time>
            {' · '}{categoryLabel(post.category)}
        </p>
    );
}

function LeadPost({ post }) {
    return (
        <article>
            <Link href={`/blog/${post.slug}`} className="group block">
                {post.featuredImage?.url && (
                    <img {...photoSources(post.featuredImage.url, [640, 960, 1600])} sizes="(min-width: 1024px) 784px, 100vw" alt="" loading="lazy" className="w-full aspect-[16/9] object-cover bg-neutral-100 mb-5" />
                )}
                <h3 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] leading-tight text-neutral-900 text-balance break-words group-hover:underline underline-offset-4 decoration-2">
                    {post.title}
                </h3>
                <div className="mt-2"><Meta post={post} /></div>
                {post.excerpt && (
                    <p className="mt-3 max-w-[65ch] leading-relaxed text-neutral-800 line-clamp-3">{post.excerpt}</p>
                )}
            </Link>
        </article>
    );
}

function PostRow({ post }) {
    return (
        <li className="border-t border-neutral-300">
            <Link href={`/blog/${post.slug}`} className="group flex items-start justify-between gap-5 py-5">
                <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold leading-snug text-neutral-900 break-words group-hover:underline underline-offset-4 decoration-2">
                        {post.title}
                    </h3>
                    <div className="mt-1"><Meta post={post} /></div>
                </div>
                {post.featuredImage?.url && (
                    <img {...photoSources(post.featuredImage.url, [160, 320])} sizes="144px" alt="" loading="lazy" className="w-24 h-[4.5rem] sm:w-36 sm:h-24 flex-shrink-0 object-cover bg-neutral-100" />
                )}
            </Link>
        </li>
    );
}

export default function HomeBlogSection() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los datos al pulsar Reintentar
    useEffect(() => {
        setLoading(true);
        setLoadError(false);
        blogService.getAll({ limit: 4 })
            .then(res => setPosts(res.data || []))
            .catch(() => { setPosts([]); setLoadError(true); })
            .finally(() => setLoading(false));
    }, [reloadKey]);

    const [lead, ...rest] = posts;

    return (
        <HomeSection title="Noticias" href="/blog" linkText="Ver todas las noticias">
            {loading ? (
                <HomeSectionSkeleton rows={4} />
            ) : loadError ? (
                <HomeSectionError message="No pudimos cargar las noticias." onRetry={() => setReloadKey(k => k + 1)} />
            ) : !lead ? (
                <p className="text-neutral-700">Todavía no hay noticias publicadas.</p>
            ) : (
                <>
                    <LeadPost post={lead} />
                    {rest.length > 0 && <ul className="mt-9 border-b border-neutral-300">{rest.map(p => <PostRow key={p._id} post={p} />)}</ul>}
                </>
            )}
        </HomeSection>
    );
}
