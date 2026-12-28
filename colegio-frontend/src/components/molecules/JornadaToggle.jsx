import { LuSun, LuMoon } from 'react-icons/lu';

const JORNADAS = [
    { key: 'manana', label: 'Jornada mañana', Icon: LuSun },
    { key: 'tarde', label: 'Jornada tarde', Icon: LuMoon },
];

/** Selector de jornada. `dark` lo adapta a las secciones oscuras. */
export default function JornadaToggle({ value, onChange, dark = false }) {
    const on = dark ? 'bg-white text-neutral-900' : 'bg-neutral-900 text-white';
    const off = dark ? 'text-neutral-300 hover:text-white' : 'text-neutral-600 hover:text-neutral-900';
    return (
        <div className={`inline-flex w-fit rounded-xl p-1 border ${dark ? 'bg-white/5 border-white/15' : 'bg-white border-neutral-300'}`}>
            {JORNADAS.map(({ key, label, Icon }) => (
                <button
                    key={key}
                    type="button"
                    aria-pressed={value === key}
                    onClick={() => onChange(key)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${value === key ? on : off}`}
                >
                    <Icon aria-hidden="true" className="w-4 h-4" />
                    {label}
                </button>
            ))}
        </div>
    );
}
