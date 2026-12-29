import Link from 'next/link';
import MessagePage from '@/components/molecules/MessagePage';
import { buttonClass } from '@/lib/publicStyles';

export default function ActivityNotFound() {
    return (
        <MessagePage title="Actividad no encontrada" text="Puede que el enlace esté mal escrito o que la actividad ya no esté disponible.">
            <Link href="/actividades" className={buttonClass}>
                Ver todas las actividades
            </Link>
        </MessagePage>
    );
}
