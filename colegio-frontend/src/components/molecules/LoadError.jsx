import { buttonClass } from '@/lib/publicStyles';

/** Aviso de carga fallida con reintento. */
export default function LoadError({ title, onRetry, retrying = false }) {
    return (
        <div role="alert" className="py-4">
            <p className="text-xl font-bold text-neutral-900">{title}</p>
            <p className="mt-1 text-neutral-700">El servidor no respondió. Revisa tu conexión e inténtalo de nuevo.</p>
            <button type="button" onClick={onRetry} disabled={retrying} className={`mt-5 ${buttonClass}`}>
                {retrying ? 'Reintentando…' : 'Reintentar'}
            </button>
        </div>
    );
}
