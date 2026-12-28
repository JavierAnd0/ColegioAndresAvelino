import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import LegalDocument from '@/components/organisms/LegalDocument';

const sections = [
    {
        id: 'objeto',
        title: '1. Objeto del Sitio Web',
        content: [
            'El presente sitio web es propiedad de la Institución Educativa Misael Pastrana Borrero, sede Longas, institución educativa legalmente constituida en Colombia de conformidad con la Ley 115 de 1994 (Ley General de Educación) y las disposiciones del Ministerio de Educación Nacional.',
            'Este portal tiene como finalidad brindar información institucional a estudiantes, padres de familia, acudientes, docentes y comunidad en general sobre las actividades, eventos, noticias y servicios de la institución educativa.',
        ],
    },
    {
        id: 'uso-aceptable',
        title: '2. Condiciones de Uso Aceptable',
        content: [
            'Al acceder y utilizar este sitio web, el usuario se compromete a:',
        ],
        list: [
            'Hacer un uso lícito, responsable y de buena fe del contenido publicado.',
            'No reproducir, distribuir ni modificar el contenido sin autorización expresa de la institución.',
            'No utilizar el sitio para fines comerciales, publicitarios ni ajenos al propósito institucional.',
            'No intentar acceder de forma no autorizada a secciones restringidas del sitio.',
            'No publicar ni transmitir contenido que vulnere derechos de terceros o la normativa colombiana vigente.',
            'Respetar los derechos de los menores de edad, en concordancia con el Código de la Infancia y la Adolescencia (Ley 1098 de 2006).',
        ],
    },
    {
        id: 'propiedad-intelectual',
        title: '3. Propiedad Intelectual',
        content: [
            'Todos los contenidos publicados en este sitio web — incluyendo textos, imágenes, logotipos, gráficos, videos y diseño — son propiedad de la Institución Educativa Misael Pastrana Borrero o de sus respectivos titulares, y están protegidos por la Ley 23 de 1982 y la Decisión Andina 351 de 1993 sobre derechos de autor.',
            'Queda expresamente prohibida su reproducción total o parcial sin previa autorización escrita de la institución, salvo los usos permitidos por la ley colombiana.',
        ],
    },
    {
        id: 'enlaces',
        title: '4. Enlaces a Sitios Externos',
        content: [
            'Este sitio puede contener enlaces a páginas web de terceros (entidades gubernamentales, aliados académicos, etc.). La Institución Educativa Misael Pastrana Borrero no es responsable del contenido, veracidad ni disponibilidad de dichos sitios externos, y no implica ningún tipo de respaldo o recomendación de su parte.',
        ],
    },
    {
        id: 'responsabilidad',
        title: '5. Limitación de Responsabilidad',
        content: [
            'La Institución Educativa Misael Pastrana Borrero realiza todos los esfuerzos razonables para mantener la información actualizada y correcta, pero no garantiza la ausencia de errores, interrupciones técnicas ni la disponibilidad continua del servicio.',
            'La institución no será responsable por daños directos o indirectos derivados del acceso, uso o imposibilidad de uso de este sitio web, en la medida permitida por la legislación colombiana vigente.',
        ],
    },
    {
        id: 'privacidad',
        title: '6. Protección de Datos Personales',
        content: [
            'El tratamiento de datos personales recabados a través de este sitio se rige por la Política de Privacidad de la institución, de conformidad con la Ley Estatutaria 1581 de 2012 y el Decreto Reglamentario 1377 de 2013.',
        ],
        linkLabel: 'Consultar nuestra Política de Privacidad',
        linkHref: '/privacidad',
    },
    {
        id: 'ley-aplicable',
        title: '7. Ley Aplicable y Jurisdicción',
        content: [
            'Los presentes términos se rigen por las leyes de la República de Colombia. Cualquier controversia que surja en relación con el uso de este sitio web será sometida a la jurisdicción de los jueces y tribunales competentes de Colombia, sin perjuicio de los mecanismos alternativos de solución de conflictos previstos en la ley.',
        ],
    },
    {
        id: 'modificaciones',
        title: '8. Modificaciones',
        content: [
            'La Institución Educativa Misael Pastrana Borrero se reserva el derecho de modificar estos términos en cualquier momento. Los cambios entrarán en vigor desde su publicación en este sitio web. El uso continuado del sitio tras la publicación de modificaciones implica la aceptación de las nuevas condiciones.',
            'Fecha de última actualización: 2 de abril de 2026.',
        ],
    },
];

export default function TerminosPage() {
    return (
        <MainLayout>
            <PageHero
                title="Términos de"
                accent="uso"
                subtitle="Condiciones que rigen el acceso y uso de este sitio web institucional, conforme a la legislación colombiana vigente."
            />
            <LegalDocument
                sections={sections}
                intro={"Al navegar por este sitio web, el usuario acepta los presentes términos y condiciones en su totalidad. Si no está de acuerdo con alguno de ellos, le rogamos que no utilice el sitio."}
                contactTitle="¿Tienes preguntas?"
                contactText="Para consultas sobre estos términos, comunícate con la institución a través de nuestro formulario de contacto."
            />
        </MainLayout>
    );
}
