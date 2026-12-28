import * as Sentry from '@sentry/nextjs';
import MainLayout from '@/components/templates/MainLayout';
import ActivityList from '@/components/organisms/ActivityList';
import { activityTypeLabels } from '@/lib/activityLabels';

const PER_PAGE = 12;
const API = process.env.NEXT_PUBLIC_API_URL;

async function getJson(path, what) {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`La API respondió ${res.status} al pedir ${what}`);
    return res.json();
}

// El listado se pinta en el servidor y su estado vive en la URL:
// /actividades?grado=2&tipo=cuento&q=zorro&pagina=2
export default async function ActividadesPage({ searchParams }) {
    const sp = await searchParams;
    const one = (v) => (Array.isArray(v) ? v[0] : v) || '';

    const gradeParam = one(sp.grado);
    const grade = /^\d{1,2}$/.test(gradeParam) && Number(gradeParam) <= 11 ? gradeParam : '';
    const type = Object.hasOwn(activityTypeLabels, one(sp.tipo)) ? one(sp.tipo) : '';
    const search = one(sp.q).trim().slice(0, 100);
    const page = Math.max(1, Number.parseInt(one(sp.pagina), 10) || 1);

    const params = new URLSearchParams({ page: String(page), limit: String(PER_PAGE) });
    if (grade) params.set('grade', grade);
    if (type) params.set('type', type);
    if (search) params.set('search', search);

    const [listRes, gradesRes, typesRes] = await Promise.allSettled([
        getJson(`/activities?${params}`, 'las actividades'),
        getJson('/grades', 'los grados'),
        getJson('/activities/types', 'los tipos de actividad'),
    ]);
    for (const r of [listRes, gradesRes, typesRes]) {
        if (r.status === 'rejected') Sentry.captureException(r.reason);
    }

    const list = listRes.status === 'fulfilled' ? listRes.value : null;
    const grades = gradesRes.status === 'fulfilled'
        ? (gradesRes.value.data || []).map((g) => g.order).sort((a, b) => a - b)
        : [];
    const types = typesRes.status === 'fulfilled' ? typesRes.value.data || [] : [];

    return (
        <MainLayout>
            <ActivityList
                activities={list?.data || []}
                loadError={!list}
                filtersError={gradesRes.status === 'rejected' || typesRes.status === 'rejected'}
                total={list?.total || 0}
                page={page}
                pages={list?.pages || 1}
                grades={grades}
                types={types}
                grade={grade}
                type={type}
                search={search}
            />
        </MainLayout>
    );
}
