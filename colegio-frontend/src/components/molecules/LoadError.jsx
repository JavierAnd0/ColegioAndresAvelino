import { LuCloudOff } from 'react-icons/lu';

/** Aviso de carga fallida con reintento. `dark` lo adapta a las secciones oscuras. */
export default function LoadError({ title, onRetry, dark = false }) {
    return (
        <div role="alert" className="text-center py-20 flex flex-col items-center gap-4">
            <LuCloudOff aria-hidden="true" className={`h-10 w-10 ${dark ? 'text-neutral-500' : 'text-neutral-400'}`} />
            <div>
                <p className={`font-display font-bold text-lg ${dark ? 'text-white' : 'text-neutral-900'}`}>{title}</p>
                <p className={`text-sm mt-1 ${dark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                    El servidor no respondió. Revisa tu conexión e inténtalo de nuevo.
                </p>
            </div>
            <button type="button" onClick={onRetry}
                className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 transition-colors cursor-pointer">
                Reintentar
            </button>
        </div>
    );
}
