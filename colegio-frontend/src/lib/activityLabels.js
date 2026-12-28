export const activityTypeLabels = {
    cuento: 'Cuento',
    colorear: 'Colorear',
    numeros: 'Números',
    rompecabezas: 'Rompecabezas',
    juego: 'Juego',
    lectura: 'Lectura',
    otro: 'Otro',
};

export const gradeLabel = (order) => (Number(order) === 0 ? 'Preescolar' : `${order}°`);

// Un texto corto para los grados de una actividad:
// [2] → "2°" · [0,1,2,3] → "Preescolar a 3°" · [1,3,5] → "1°, 3° y 5°"
export function gradesLabel(grades = []) {
    const sorted = [...new Set(grades.map(Number))].sort((a, b) => a - b);
    if (sorted.length === 0) return '';
    if (sorted.length === 1) return gradeLabel(sorted[0]);
    const consecutive = sorted.every((g, i) => i === 0 || g - sorted[i - 1] === 1);
    if (consecutive && sorted.length > 2) {
        return `${gradeLabel(sorted[0])} a ${gradeLabel(sorted[sorted.length - 1])}`;
    }
    const labels = sorted.map(gradeLabel);
    return `${labels.slice(0, -1).join(', ')} y ${labels[labels.length - 1]}`;
}

// Mismo estilo de etiqueta que las categorías del blog: fondo claro, texto oscuro
export const activityTypePillStyle = {
    cuento: 'bg-blue-50 text-blue-800',
    lectura: 'bg-blue-50 text-blue-800',
    colorear: 'bg-yellow-50 text-yellow-800',
    numeros: 'bg-emerald-50 text-emerald-800',
    rompecabezas: 'bg-brand-50 text-brand-800',
    juego: 'bg-red-50 text-red-800',
    otro: 'bg-neutral-100 text-neutral-700',
};
