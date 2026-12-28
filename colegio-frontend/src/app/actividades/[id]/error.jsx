'use client';
import * as Sentry from '@sentry/nextjs';
import { useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/templates/MainLayout';

// Se muestra cuando la API no responde al abrir una actividad.
export default function ActivityError({ error, reset }) {
    const router = useRouter();
    const [retrying, startRetry] = useTransition();
    useEffect(() => { Sentry.captureException(error); }, [error]);
    // El error viene del servidor: hay que volver a pedir la página, no solo re-pintarla
    const retry = () => startRetry(() => { router.refresh(); reset(); });
    return (
        <MainLayout>
            <div role="alert" className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center gap-4">
                <h1 className="font-display font-bold text-neutral-900 text-2xl">No pudimos cargar esta actividad</h1>
                <p className="text-neutral-600 max-w-sm">
                    El servidor no respondió. Revisa tu conexión e inténtalo de nuevo en un momento.
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                    <button type="button" onClick={retry} disabled={retrying}
                        className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 transition-colors cursor-pointer disabled:opacity-60">
                        {retrying ? 'Reintentando…' : 'Reintentar'}
                    </button>
                    <Link href="/actividades" className="px-5 py-2.5 text-sm font-semibold text-brand-700 underline underline-offset-2">
                        Ver todas las actividades
                    </Link>
                </div>
            </div>
        </MainLayout>
    );
}
