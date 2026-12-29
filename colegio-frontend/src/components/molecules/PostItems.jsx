import Link from 'next/link';
import { categoryLabel } from '@/lib/blogCategories';
import { photoSources } from '@/lib/photoSources';

export function PostMeta({ post }) {
    const date = new Date(post.publishedAt);
    return (
        <p className="text-neutral-700">
            <time dateTime={date.toISOString()}>
                {date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Bogota' })}
            </time>
            {' · '}{categoryLabel(post.category)}
        </p>
    );
}

/** La publicación más reciente, con su foto grande. `heading`: nivel del título. */
export function LeadPost({ post, heading: Heading = 'h3' }) {
    return (
        <article>
            <Link href={`/blog/${post.slug}`} className="group block">
                {post.featuredImage?.url && (
                    <img {...photoSources(post.featuredImage.url, [640, 960, 1600])} sizes="(min-width: 1024px) 784px, 100vw" alt="" loading="lazy" className="w-full aspect-[16/9] object-cover bg-neutral-100 mb-5" />
                )}
                <Heading className="text-2xl md:text-3xl font-bold tracking-[-0.02em] leading-tight text-neutral-900 text-balance break-words group-hover:underline underline-offset-4 decoration-2">
                    {post.title}
                </Heading>
                <div className="mt-2"><PostMeta post={post} /></div>
                {post.excerpt && (
                    <p className="mt-3 max-w-[65ch] leading-relaxed text-neutral-800 line-clamp-3">{post.excerpt}</p>
                )}
            </Link>
        </article>
    );
}

export function PostRow({ post, heading: Heading = 'h3', excerpt = false }) {
    return (
        <li className="border-t border-neutral-300">
            <Link href={`/blog/${post.slug}`} className="group flex items-start justify-between gap-5 py-5">
                <div className="min-w-0">
                    <Heading className="text-lg sm:text-xl font-bold leading-snug text-neutral-900 break-words group-hover:underline underline-offset-4 decoration-2">
                        {post.title}
                    </Heading>
                    <div className="mt-1"><PostMeta post={post} /></div>
                    {excerpt && post.excerpt && (
                        <p className="max-sm:hidden mt-2 max-w-[60ch] leading-relaxed text-neutral-800 line-clamp-2">{post.excerpt}</p>
                    )}
                </div>
                {post.featuredImage?.url && (
                    <img {...photoSources(post.featuredImage.url, [160, 320])} sizes="144px" alt="" loading="lazy" className="w-24 h-[4.5rem] sm:w-36 sm:h-24 flex-shrink-0 object-cover bg-neutral-100" />
                )}
            </Link>
        </li>
    );
}
