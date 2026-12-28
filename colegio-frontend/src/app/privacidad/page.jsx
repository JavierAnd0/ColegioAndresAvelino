import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import LegalDocument from '@/components/organisms/LegalDocument';

const derechosTitular = [
    { label: 'Conocer', desc: 'los datos personales que la institución tiene sobre usted.' },
    { label: 'Actualizar', desc: 'sus datos cuando sean inexactos, incompletos o estén desactualizados.' },
    { label: 'Rectificar', desc: 'información incorrecta sobre usted en nuestras bases de datos.' },
    { label: 'Suprimir', desc: 'sus datos cuando no sean necesarios para la finalidad que justificó su recolección, salvo obligación legal de conservarlos.' },
    { label: 'Revocar', desc: 'la autorización de tratamiento de sus datos personales en cualquier momento.' },
    { label: 'Acceder', desc: 'gratuitamente a sus datos personales que hayan sido objeto de tratamiento.' },
    { label: 'Presentar quejas', desc: 'ante la Superintendencia de Industria y Comercio (SIC) cuando considere que sus derechos han sido vulnerados.' },
];

const tiposDatos = [
    {
        categoria: 'Datos de identificación',
        ejemplos: 'Nombre, número de documento, fecha de nacimiento.',
        finalidad: 'Identificar a estudiantes, padres, acudientes y docentes vinculados a la institución.',
    },
    {
        categoria: 'Datos de contacto',
        ejemplos: 'Dirección, teléfono, correo electrónico.',
        finalidad: 'Comunicaciones institucionales, citaciones y boletines informativos.',
    },
    {
        categoria: 'Datos académicos',
        ejemplos: 'Calificaciones, grado, historial escolar.',
        finalidad: 'Gestión del proceso educativo conforme a la Ley 115 de 1994 y el Decreto 1290 de 2009.',
    },
    {
        categoria: 'Datos de navegación',
        ejemplos: 'Dirección IP, páginas visitadas, tipo de dispositivo.',
        finalidad: 'Análisis estadístico del sitio web para mejorar la experiencia del usuario.',
    },
    {
        categoria: 'Datos del formulario de contacto',
        ejemplos: 'Nombre, correo electrónico, mensaje.',
        finalidad: 'Gestionar y responder solicitudes, peticiones o inquietudes enviadas por el usuario.',
    },
];

const sections = [
    {
        id: 'responsable',
        title: '1. Responsable del Tratamiento',
        content: [
            'El responsable del tratamiento de datos personales es la Institución Educativa Misael Pastrana Borrero, sede Longas, institución educativa de Colombia, inscrita ante la Secretaría de Educación correspondiente de conformidad con la Ley 115 de 1994.',
            'Para ejercer sus derechos o realizar consultas relacionadas con el tratamiento de sus datos personales, puede contactarnos a través del formulario de nuestra página web o al correo institucional.',
        ],
    },
    {
        id: 'base-legal',
        title: '2. Base Legal',
        content: [
            'El tratamiento de datos personales realizado por la institución se fundamenta en:',
        ],
        list: [
            'Ley Estatutaria 1581 de 2012 — Protección de Datos Personales.',
            'Decreto Reglamentario 1377 de 2013 — Reglamentación parcial de la Ley 1581.',
            'Decreto Único Reglamentario 1074 de 2015, Libro 2, Parte 2, Título 2 — Protección de Datos.',
            'Ley 115 de 1994 — Ley General de Educación.',
            'Ley 1581 de 2012, Art. 10 — Causales de excepción al requisito de autorización (relación contractual o legal con el titular).',
        ],
    },
    {
        id: 'tipos-datos',
        title: '3. Datos Personales Tratados',
        content: [
            'De acuerdo con el principio de finalidad y el principio de minimización, la institución recopila únicamente los datos necesarios para cumplir sus objetivos educativos e institucionales:',
        ],
        table: tiposDatos,
    },
    {
        id: 'finalidades',
        title: '4. Finalidades del Tratamiento',
        content: [
            'Sus datos personales serán tratados para las siguientes finalidades, en estricto cumplimiento del principio de finalidad establecido en el Art. 4 de la Ley 1581 de 2012:',
        ],
        list: [
            'Gestión del proceso de matrícula, seguimiento académico y comunicación con la familia.',
            'Publicación del Cuadro de Honor (con consentimiento previo del titular o su representante legal).',
            'Envío de circulares, boletines y comunicados institucionales.',
            'Cumplimiento de obligaciones legales ante el Ministerio de Educación Nacional y la Secretaría de Educación.',
            'Mejora continua del sitio web y los servicios digitales de la institución.',
            'Respuesta a solicitudes, PQRS y solicitudes de información.',
        ],
    },
    {
        id: 'derechos',
        title: '5. Derechos del Titular',
        content: [
            'De conformidad con el Artículo 8 de la Ley 1581 de 2012, los titulares de datos personales tienen los siguientes derechos:',
        ],
        rights: derechosTitular,
    },
    {
        id: 'procedimiento',
        title: '6. Procedimiento para Ejercer sus Derechos',
        content: [
            'Para ejercer cualquiera de sus derechos como titular, puede:',
        ],
        list: [
            'Enviar una solicitud escrita al correo electrónico institucional con asunto "Habeas Data".',
            'Radicar su solicitud presencialmente en la secretaría de la institución.',
            'Utilizar el formulario de contacto disponible en este sitio web.',
        ],
        extra: 'La institución dará respuesta a su solicitud dentro de los plazos establecidos por la Ley 1581 de 2012: diez (10) días hábiles para consultas y quince (15) días hábiles para reclamos, prorrogables según la ley.',
    },
    {
        id: 'transferencia',
        title: '7. Transferencia y Transmisión de Datos',
        content: [
            'Sus datos personales no serán vendidos, cedidos ni compartidos con terceros no autorizados. Solo podrán ser transmitidos a:',
        ],
        list: [
            'Entidades gubernamentales (Ministerio de Educación, Secretarías de Educación, ICBF) cuando así lo exija la ley.',
            'Operadores de servicios tecnológicos que prestan servicios a la institución (correo, plataformas académicas), bajo acuerdos de confidencialidad.',
            'Terceros con su consentimiento previo, expreso e informado.',
        ],
    },
    {
        id: 'seguridad',
        title: '8. Medidas de Seguridad',
        content: [
            'La Institución Educativa Misael Pastrana Borrero implementa medidas técnicas, humanas y administrativas para garantizar la seguridad de sus datos personales y evitar su adulteración, pérdida, consulta, uso o acceso no autorizado, en cumplimiento del principio de seguridad de la Ley 1581 de 2012.',
        ],
    },
    {
        id: 'menores',
        title: '9. Tratamiento de Datos de Menores de Edad',
        content: [
            'El tratamiento de datos personales de menores de edad se realizará únicamente con la autorización de sus padres o representantes legales, y garantizando en todo momento el respeto por los derechos prevalentes de los niños, niñas y adolescentes, conforme a la Ley 1098 de 2006 (Código de la Infancia y la Adolescencia) y el artículo 7 de la Ley 1581 de 2012.',
        ],
    },
    {
        id: 'cookies',
        title: '10. Cookies y Tecnologías de Rastreo',
        content: [
            'Este sitio web puede utilizar cookies técnicas necesarias para su funcionamiento. No se usan cookies de seguimiento publicitario ni se comparte información de navegación con redes publicitarias. Al continuar navegando, el usuario acepta el uso de cookies esenciales.',
        ],
    },
    {
        id: 'vigencia',
        title: '11. Vigencia y Modificaciones',
        content: [
            'La presente Política de Privacidad rige a partir del 2 de abril de 2026. La institución se reserva el derecho de modificarla en cualquier momento para adaptarla a cambios legislativos o institucionales. Las actualizaciones serán publicadas en este mismo sitio.',
            'Para consultas adicionales sobre el tratamiento de sus datos, puede acudir a la Superintendencia de Industria y Comercio (SIC), autoridad colombiana de protección de datos personales.',
        ],
    },
];

export default function PrivacidadPage() {
    return (
        <MainLayout>
            <PageHero
                title="Política de"
                accent="privacidad"
                subtitle="Conoce cómo recopilamos, usamos y protegemos tu información personal, en cumplimiento de la Ley 1581 de 2012 (habeas data)."
            />
            <LegalDocument
                sections={sections}
                intro={
                    <>
                        <p className="font-semibold mb-1">Compromiso institucional con sus datos</p>
                        <p>
                            La Institución Educativa Misael Pastrana Borrero reconoce que la protección de datos personales es un derecho fundamental en Colombia. Esta política describe de forma transparente cómo tratamos su información.
                        </p>
                    </>
                }
                contactTitle="Ejercer sus derechos de Habeas Data"
                contactText="Para solicitudes de acceso, rectificación, supresión o revocación de autorización, contáctenos directamente."
            >
                <p className="mt-8 text-sm text-neutral-600 leading-relaxed">
                    Autoridad de protección de datos en Colombia:{' '}
                    <a href="https://www.sic.gov.co" target="_blank" rel="noopener noreferrer"
                        className="font-semibold text-brand-700 underline underline-offset-2">
                        Superintendencia de Industria y Comercio (SIC)
                        <span className="sr-only"> (se abre en otra pestaña)</span>
                    </a>
                </p>
            </LegalDocument>
        </MainLayout>
    );
}
