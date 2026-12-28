// Categorías públicas del blog (deben coincidir con las del backend)
export const blogCategories = [
    { value: 'noticias',    label: 'Noticias' },
    { value: 'eventos',     label: 'Eventos' },
    { value: 'actividades', label: 'Actividades' },
    { value: 'logros',      label: 'Logros' },
    { value: 'anuncios',    label: 'Anuncios' },
];

// Un solo estilo de etiqueta de categoría para todo el blog (fondo claro, texto oscuro:
// se lee igual sobre blanco que sobre una foto)
export const categoryPillStyle = {
    noticias:    'bg-blue-50 text-blue-800',
    eventos:     'bg-brand-50 text-brand-800',
    actividades: 'bg-yellow-50 text-yellow-800',
    logros:      'bg-emerald-50 text-emerald-800',
    anuncios:    'bg-red-50 text-red-800',
    general:     'bg-neutral-100 text-neutral-700',
};

export const categoryLabel = (value) =>
    blogCategories.find((c) => c.value === value)?.label || 'General';
