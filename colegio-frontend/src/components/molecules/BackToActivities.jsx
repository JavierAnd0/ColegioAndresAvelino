'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export const LAST_LIST_KEY = 'actividades:ultimo-listado';

// Vuelve al listado tal como se dejó (grado, tipo, búsqueda y página).
// Si se entró directo por un enlace compartido, va al listado completo.
export default function BackToActivities({ className, children }) {
    const [href, setHref] = useState('/actividades');
    useEffect(() => {
        try {
            const last = sessionStorage.getItem(LAST_LIST_KEY);
            if (last?.startsWith('/actividades')) setHref(last);
        } catch { /* sin sessionStorage */ }
    }, []);
    return <Link href={href} className={className}>{children}</Link>;
}
