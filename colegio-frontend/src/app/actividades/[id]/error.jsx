'use client';
import * as Sentry from '@sentry/nextjs';
import { useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MessagePage from '@/components/molecules/MessagePage';
import { buttonClass, linkClass } from '@/lib/publicStyles';

// Se muestra cuando la API no responde al abrir una actividad.
export default function ActivityError({ error, reset }) {
    const router = useRouter();
    const [retrying, startRetry] = useTransition();
    useEffect(() => { Sentry.captureException(error); }, [error]);
    // El error viene del servidor: hay que volver a pedir la página, no solo re-pintarla
    const retry = () => startRetry(() => { router.refresh(); reset(); });
    return (
        <MessagePage role="alert" title="No pudimos cargar esta actividad" text="El servidor no respondió. Revisa tu conexión e inténtalo de nuevo en un momento.">
            <button type="button" onClick={retry} disabled={retrying} className={buttonClass}>
                {retrying ? 'Reintentando…' : 'Reintentar'}
            </button>
            <Link href="/actividades" className={`inline-flex items-center min-h-12 ${linkClass}`}>
                Ver todas las actividades
            </Link>
        </MessagePage>
    );
}
