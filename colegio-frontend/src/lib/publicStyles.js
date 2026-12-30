// Clases que comparten las páginas públicas: enlaces, botones, pestañas y campos.
export const linkClass =
    'font-semibold text-brand-800 underline underline-offset-4 decoration-2 decoration-brand-300 hover:decoration-brand-800 cursor-pointer';

export const buttonClass =
    `inline-flex items-center justify-center min-h-12 px-6 bg-brand-800 text-white font-bold hover:bg-brand-900 cursor-pointer
    disabled:opacity-60 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800`;

export const fieldClass =
    `min-h-11 px-3 bg-white border border-neutral-500 text-base text-neutral-900 placeholder:text-neutral-600
    focus:outline-2 focus:outline-offset-0 focus:outline-brand-800`;

export const tabClass = (selected) => `min-h-11 -mb-px border-b-4 font-semibold cursor-pointer ${selected
    ? 'border-brand-800 text-brand-900'
    : 'border-transparent text-neutral-700 hover:text-brand-800 hover:border-neutral-400'}`;
