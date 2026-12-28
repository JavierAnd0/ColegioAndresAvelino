import Link from 'next/link';
import MainLayout from '@/components/templates/MainLayout';

export default function ActivityNotFound() {
    return (
        <MainLayout>
            <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center gap-4">
                <h1 className="font-display font-bold text-neutral-900 text-2xl">Actividad no encontrada</h1>
                <p className="text-neutral-600 max-w-sm">
                    Puede que el enlace esté mal escrito o que la actividad ya no esté disponible.
                </p>
                <Link href="/actividades"
                    className="mt-2 inline-flex items-center px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 transition-colors">
                    Ver todas las actividades
                </Link>
            </div>
        </MainLayout>
    );
}
