export default async function sitemap() {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://colegio.edu.co';
    const apiUrl  = process.env.NEXT_PUBLIC_API_URL  || 'http://localhost:5000/api';

    // Rutas estáticas
    const staticRoutes = [
        { url: siteUrl,                   priority: 1.0,  changeFrequency: 'weekly' },
        { url: `${siteUrl}/actividades`,  priority: 0.8,  changeFrequency: 'weekly' },
        { url: `${siteUrl}/blog`,         priority: 0.8,  changeFrequency: 'daily'  },
        { url: `${siteUrl}/calendario`,   priority: 0.7,  changeFrequency: 'weekly' },
        { url: `${siteUrl}/cuadro-honor`, priority: 0.6,  changeFrequency: 'monthly'},
        { url: `${siteUrl}/nosotros`,     priority: 0.6,  changeFrequency: 'monthly'},
        { url: `${siteUrl}/contacto`,     priority: 0.6,  changeFrequency: 'monthly'},
    ].map(r => ({ ...r, lastModified: new Date() }));

    // Posts del blog (dinámicos)
    // El backend entrega como máximo 100 por página: se recorren todas las páginas
    let blogRoutes = [];
    try {
        const PER_PAGE = 100;
        const posts = [];
        for (let page = 1, pages = 1; page <= pages && page <= 50; page++) {
            const res = await fetch(
                `${apiUrl}/blog?status=publicado&limit=${PER_PAGE}&page=${page}`,
                { next: { revalidate: 3600 } }
            );
            if (!res.ok) break;
            const data = await res.json();
            posts.push(...(data.data || []));
            pages = data.pages || 1;
        }
        blogRoutes = posts.map(post => ({
            url:             `${siteUrl}/blog/${post.slug}`,
            lastModified:    new Date(post.updatedAt || post.publishedAt),
            changeFrequency: 'monthly',
            priority:        0.7,
        }));
    } catch {
        // Si la API no responde, el sitemap solo incluye las rutas estáticas
    }

    return [...staticRoutes, ...blogRoutes];
}
