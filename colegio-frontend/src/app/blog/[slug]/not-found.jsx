import Link from 'next/link';
import MessagePage from '@/components/molecules/MessagePage';
import { buttonClass } from '@/lib/publicStyles';

export default function PostNotFound() {
    return (
        <MessagePage title="Publicación no encontrada" text="Puede que el enlace esté mal escrito o que la publicación se haya retirado.">
            <Link href="/blog" className={buttonClass}>
                Ver todas las noticias
            </Link>
        </MessagePage>
    );
}
