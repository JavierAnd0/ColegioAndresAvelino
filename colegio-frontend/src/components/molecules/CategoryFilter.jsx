'use client';

export default function CategoryFilter({
    categories = [],
    activeCategory = 'all',
    onCategoryChange,
    className = '',
}) {
    const allCategories = [{ value: 'all', label: 'Todos' }, ...categories];

    return (
        <div className={`flex flex-wrap gap-2 ${className}`}>
            {allCategories.map((cat) => {
                const active = activeCategory === cat.value;
                return (
                    <button
                        key={cat.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onCategoryChange?.(cat.value)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer
                            ${active
                                ? 'bg-neutral-900 text-white'
                                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-900'
                            }`}
                    >
                        {/* El punto sirve de leyenda: es el mismo color que en el calendario */}
                        {cat.dot && <span aria-hidden="true" className={`w-2 h-2 rounded-full ${cat.dot}`} />}
                        {cat.filterLabel || cat.label}
                    </button>
                );
            })}
        </div>
    );
}
