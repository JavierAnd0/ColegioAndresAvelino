import * as Sentry from '@sentry/nextjs';
import MainLayout from '@/components/templates/MainLayout';
import BlogList from '@/components/organisms/BlogList';
import { blogCategories } from '@/lib/blogCategories';

const PER_PAGE = 9;
const CATEGORY_VALUES = blogCategories.map((c) => c.value);

// El listado se pinta en el servidor y su estado vive en la URL:
// /blog?categoria=logros&q=feria&etiqueta=ciencia&pagina=2
export default async function BlogPage({ searchParams }) {
    const sp = await searchParams;
    const one = (v) => (Array.isArray(v) ? v[0] : v) || '';

    const category = CATEGORY_VALUES.includes(one(sp.categoria)) ? one(sp.categoria) : 'all';
    const search = one(sp.q).trim().slice(0, 100);
    const tag = one(sp.etiqueta).trim().slice(0, 50);
    const page = Math.max(1, Number.parseInt(one(sp.pagina), 10) || 1);

    const params = new URLSearchParams({ page: String(page), limit: String(PER_PAGE) });
    if (category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    if (tag) params.set('tag', tag);

    let data = null;
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/blog?${params}`, {
            next: { revalidate: 60 },
        });
        if (!res.ok) throw new Error(`La API respondió ${res.status} al pedir el listado del blog`);
        data = await res.json();
    } catch (error) {
        Sentry.captureException(error);
    }

    return (
        <MainLayout>
            <BlogList
                posts={data?.data || []}
                loadError={!data}
                total={data?.total || 0}
                page={page}
                pages={data?.pages || 1}
                activeCategory={category}
                search={search}
                tag={tag}
            />
        </MainLayout>
    );
}
