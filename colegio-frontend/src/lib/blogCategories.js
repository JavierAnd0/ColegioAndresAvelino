// Categorías públicas del blog (deben coincidir con las del backend)
export const blogCategories = [
    { value: 'noticias',    label: 'Noticias' },
    { value: 'eventos',     label: 'Eventos' },
    { value: 'actividades', label: 'Actividades' },
    { value: 'logros',      label: 'Logros' },
    { value: 'anuncios',    label: 'Anuncios' },
];

export const categoryLabel = (value) =>
    blogCategories.find((c) => c.value === value)?.label || 'General';
