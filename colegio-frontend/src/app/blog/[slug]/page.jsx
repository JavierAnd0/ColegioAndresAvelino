import MainLayout from '@/components/templates/MainLayout';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PostContent from '@/components/molecules/PostContent';
import { PostMeta } from '@/components/molecules/PostItems';
import { categoryLabel } from '@/lib/blogCategories';
import { linkClass } from '@/lib/publicStyles';
import { photoSources } from '@/lib/photoSources';

/* ══════════════════════════════════════
   DATA FETCHING
══════════════════════════════════════ */
// Devuelve { post } si existe, { missing: true } si la API dice que no existe
// (o es un borrador) y lanza un error si la API no responde.
async function getPost(slug) {
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/blog/${encodeURIComponent(slug)}`,
        { next: { revalidate: 60 } }
    );
    if (res.status === 404 || res.status === 403) return { missing: true };
    if (!res.ok) throw new Error(`La API respondió ${res.status} al pedir el post`);
    const data = await res.json();
    return data.data ? { post: data.data } : { missing: true };
}

async function getRecentPosts() {
    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/blog?limit=6`,
            { next: { revalidate: 60 } }
        );
        if (!res.ok) return [];
        const data = await res.json();
        return data.data || [];
    } catch { return []; }
}

/* ══════════════════════════════════════
   METADATA
══════════════════════════════════════ */
export async function generateMetadata({ params }) {
    const { slug } = await params;
    let post;
    try {
        ({ post } = await getPost(slug));
    } catch {
        return { title: 'Blog' };
    }
    if (!post) return { title: 'Publicación no encontrada' };
    return {
        title: post.seo?.metaTitle || post.title,
        description: post.seo?.metaDescription || post.excerpt,
        openGraph: {
            title: post.title,
            description: post.excerpt,
            url: `/blog/${post.slug}`,
            type: 'article',
            publishedTime: post.publishedAt,
            ...(post.featuredImage?.url && {
                images: [{ url: post.featuredImage.url, alt: post.featuredImage.alt || post.title }],
            }),
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.excerpt,
            ...(post.featuredImage?.url && { images: [post.featuredImage.url] }),
        },
        alternates: { canonical: `/blog/${post.slug}` },
    };
}

/* ══════════════════════════════════════
   HELPERS
══════════════════════════════════════ */

const formatDateLong = (d) =>
    new Date(d).toLocaleDateString('es-CO', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Bogota',
    });

// Proporciones que ofrece el editor (BlogEditor: cropRatios); cualquier otra cosa usa 16/9
const IMAGE_RATIOS = ['16/9', '4/3', '3/2', '1/1'];
const imageRatio = (r) => (IMAGE_RATIOS.includes(r) ? r.replace('/', ' / ') : '16 / 9');
// Las proporciones altas a todo el ancho ocuparían toda la pantalla
const isTall = (r) => r === '1/1' || r === '4/3';

function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

/* ══════════════════════════════════════
   PAGE
══════════════════════════════════════ */
export default async function BlogPostPage({ params }) {
    const { slug } = await params;
    const [{ post, missing }, allPosts] = await Promise.all([getPost(slug), getRecentPosts()]);
    if (missing) notFound();
    const recentPosts = allPosts.filter((p) => p.slug !== slug).slice(0, 5);

    const image = post.featuredImage;
    const details = [capitalize(formatDateLong(post.publishedAt)), categoryLabel(post.category)].join(' · ');
    const byline = [post.author?.name || 'Docente', post.readingTime].filter(Boolean).join(' · ');

    return (
        <MainLayout>
            <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
                <Link href="/blog" className={`inline-flex items-center min-h-11 ${linkClass}`}>Blog</Link>

                <div className="mt-4 grid gap-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16 items-start">
                    <article className="min-w-0">
                        <header>
                            <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-neutral-900 text-balance break-words">
                                {post.title}
                            </h1>
                            <p className="mt-4 text-neutral-700">
                                <time dateTime={post.publishedAt}>{details}</time>
                                <br />
                                {byline}
                            </p>
                            {post.excerpt && (
                                <p className="mt-6 max-w-[60ch] text-xl leading-relaxed text-neutral-900 text-pretty">{post.excerpt}</p>
                            )}
                        </header>

                        {image?.url && (
                            // La proporción es la que eligió el docente en el editor; reservar el
                            // espacio evita que el texto salte cuando carga la imagen
                            <div className={`mt-8 bg-neutral-100 ${isTall(image.cropRatio) ? 'max-w-[560px]' : ''}`}
                                style={{ aspectRatio: imageRatio(image.cropRatio) }}>
                                <img
                                    {...photoSources(image.url, [640, 960, 1600])}
                                    sizes="(min-width: 1024px) 784px, 100vw"
                                    alt={image.alt || post.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        <div className="mt-8 max-w-[65ch]">
                            <PostContent content={post.content} />
                        </div>

                        {post.tags?.length > 0 && (
                            <p className="mt-10 flex flex-wrap items-center gap-x-5 text-neutral-700">
                                Etiquetas:
                                {post.tags.map((tag) => (
                                    <Link key={tag} href={`/blog?etiqueta=${encodeURIComponent(tag)}`} className={`inline-flex items-center min-h-11 ${linkClass}`}>
                                        {tag}
                                    </Link>
                                ))}
                            </p>
                        )}
                    </article>

                    <aside className="lg:sticky lg:top-24">
                        <h2 className="text-xl font-bold text-neutral-900">Publicaciones recientes</h2>
                        {recentPosts.length === 0 ? (
                            <p className="mt-3 text-neutral-700">No hay otras publicaciones.</p>
                        ) : (
                            <ul className="mt-4 border-b border-neutral-300">
                                {recentPosts.map((p) => (
                                    <li key={p._id} className="border-t border-neutral-300">
                                        <Link href={`/blog/${p.slug}`} className="group block py-4">
                                            <h3 className="font-bold leading-snug text-neutral-900 break-words group-hover:underline underline-offset-4 decoration-2">{p.title}</h3>
                                            <div className="mt-0.5"><PostMeta post={p} /></div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Link href="/blog" className={`mt-3 inline-flex items-center min-h-11 ${linkClass}`}>Ver todas las publicaciones</Link>
                    </aside>
                </div>
            </div>
        </MainLayout>
    );
}
