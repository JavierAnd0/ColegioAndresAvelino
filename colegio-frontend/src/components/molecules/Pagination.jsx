import Link from 'next/link';
import { pageItems } from '@/lib/pagination';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

const box = 'h-11 min-w-11 px-2 flex items-center justify-center font-semibold tabular-nums';

function Arrow({ target, label, Icon, hrefFor, onPageClick }) {
    if (!target) return <span aria-hidden="true" className={`${box} text-neutral-400`}><Icon className="w-5 h-5" /></span>;
    return (
        <Link href={hrefFor(target)} onClick={onPageClick(target)} aria-label={label} className={`${box} text-brand-800 hover:bg-neutral-100`}>
            <Icon aria-hidden="true" className="w-5 h-5" />
        </Link>
    );
}

/** Páginas de un listado como enlaces reales. `onPageClick(p)` devuelve el manejador del clic. */
export default function Pagination({ page, pages, hrefFor, onPageClick }) {
    if (pages <= 1) return null;
    const shared = { hrefFor, onPageClick };
    return (
        <nav aria-label="Paginación" className="mt-8 -mx-3 flex items-center">
            <Arrow target={page > 1 ? page - 1 : null} label="Página anterior" Icon={LuChevronLeft} {...shared} />
            <ol className="flex items-center">
                {pageItems(page, pages).map((p) => (typeof p === 'string' ? (
                    <li key={p} aria-hidden="true" className="w-6 text-center text-neutral-600">…</li>
                ) : (
                    <li key={p}>
                        <Link href={hrefFor(p)} onClick={onPageClick(p)} aria-label={`Página ${p}`} aria-current={p === page ? 'page' : undefined}
                            className={`${box} ${p === page ? 'bg-brand-800 text-white' : 'text-brand-800 hover:bg-neutral-100'}`}>
                            {p}
                        </Link>
                    </li>
                )))}
            </ol>
            <Arrow target={page < pages ? page + 1 : null} label="Página siguiente" Icon={LuChevronRight} {...shared} />
        </nav>
    );
}
