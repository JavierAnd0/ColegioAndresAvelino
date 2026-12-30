'use client';
import { tabClass } from '@/lib/publicStyles';

export default function CategoryFilter({ categories = [], activeCategory = 'all', onCategoryChange }) {
    return (
        // biome-ignore lint/a11y/useSemanticElements: son filtros, no campos de un formulario
        <div role="group" aria-label="Categoría" className="flex flex-wrap gap-x-6 border-b border-neutral-300">
            {[{ value: 'all', label: 'Todos' }, ...categories].map((cat) => (
                <button
                    key={cat.value}
                    type="button"
                    aria-pressed={activeCategory === cat.value}
                    onClick={() => onCategoryChange?.(cat.value)}
                    className={`inline-flex items-center gap-2 ${tabClass(activeCategory === cat.value)}`}
                >
                    {/* El color sirve de leyenda: es el mismo que en el calendario */}
                    {cat.dot && <span aria-hidden="true" className={`w-3 h-3 ${cat.dot}`} />}
                    {cat.filterLabel || cat.label}
                </button>
            ))}
        </div>
    );
}
