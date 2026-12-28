export const metadata = {
    title: 'Cuadro de honor',
    description:
        'Estudiantes destacados de cada grado y periodo en la Institución Educativa Misael Pastrana Borrero, sede Longas.',
    openGraph: {
        title: 'Cuadro de honor',
        description: 'Estudiantes destacados de cada grado y periodo.',
        url: '/cuadro-honor',
    },
    alternates: { canonical: '/cuadro-honor' },
};

export default function CuadroHonorLayout({ children }) {
    return children;
}
