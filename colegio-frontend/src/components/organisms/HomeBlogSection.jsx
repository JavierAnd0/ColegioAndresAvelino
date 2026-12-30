'use client';

import { useState, useEffect } from 'react';
import { blogService } from '@/services/blogService';
import { LeadPost, PostRow } from '@/components/molecules/PostItems';
import PageSection, { PageSectionError, PageSectionSkeleton } from '@/components/molecules/PageSection';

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
        <PageSection title="Noticias" href="/blog" linkText="Ver todas las noticias">
            {loading ? (
                <PageSectionSkeleton rows={4} />
            ) : loadError ? (
                <PageSectionError message="No pudimos cargar las noticias." onRetry={() => setReloadKey(k => k + 1)} />
            ) : !lead ? (
                <p className="text-neutral-700">Todavía no hay noticias publicadas.</p>
            ) : (
                <>
                    <LeadPost post={lead} />
                    {rest.length > 0 && <ul className="mt-9 border-b border-neutral-300">{rest.map(p => <PostRow key={p._id} post={p} />)}</ul>}
                </>
            )}
        </PageSection>
    );
}
