export const metadata = {
    title: 'Calendario de eventos',
    description:
        'Eventos, reuniones, festivos y actividades programados por la Institución Educativa Misael Pastrana Borrero, sede Longas.',
    openGraph: {
        title: 'Calendario de eventos',
        description: 'Eventos y actividades de la institución, mes a mes.',
        url: '/calendario',
    },
    alternates: { canonical: '/calendario' },
};

export default function CalendarioLayout({ children }) {
    return children;
}
