/** Botones unidos para elegir una sola opción: [{ key, label }]. */
export default function SegmentedControl({ label, options, value, onChange }) {
    return (
        // biome-ignore lint/a11y/useSemanticElements: son botones de vista, no campos de un formulario
        <div role="group" aria-label={label} className="inline-flex w-fit border border-brand-800">
            {options.map(({ key, label: text }) => (
                <button
                    key={key}
                    type="button"
                    aria-pressed={value === key}
                    onClick={() => onChange(key)}
                    className={`min-h-11 px-4 font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800
                        ${value === key ? 'bg-brand-800 text-white' : 'bg-white text-brand-900 hover:bg-neutral-100'}`}
                >
                    {text}
                </button>
            ))}
        </div>
    );
}
