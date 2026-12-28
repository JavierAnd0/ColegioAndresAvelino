import Link from 'next/link';

/** Cuerpo de las páginas legales: aviso, índice, secciones y contacto. */
export default function LegalDocument({ intro, sections, contactTitle, contactText, children }) {
    return (
        <div className="max-w-6xl mx-auto px-4 pt-8 pb-20 grid lg:grid-cols-[16rem_minmax(0,1fr)] gap-x-16 gap-y-10">
            <nav aria-labelledby="indice" className="lg:sticky lg:top-24 lg:self-start">
                <h2 id="indice" className="text-sm font-semibold text-neutral-900 mb-2">En esta página</h2>
                <ol className="flex flex-col">
                    {sections.map((sec) => (
                        <li key={sec.id}>
                            <a href={`#${sec.id}`} className="block py-1.5 text-sm text-neutral-600 hover:text-brand-700 hover:underline underline-offset-2">
                                {sec.title}
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>

            <div className="max-w-[70ch] min-w-0">
                <div className="bg-brand-50 text-brand-900 rounded-xl p-5 mb-12 leading-relaxed">{intro}</div>

                <div className="flex flex-col gap-12">
                    {sections.map((sec) => (
                        <section key={sec.id} id={sec.id} className="scroll-mt-24 flex flex-col gap-3">
                            <h2 className="font-display text-xl md:text-2xl font-bold text-neutral-900 mb-1 text-balance">{sec.title}</h2>

                            {sec.content.map((p) => (
                                <p key={p} className="text-neutral-700 leading-relaxed">{p}</p>
                            ))}

                            {sec.list && (
                                <ul className="list-disc pl-5 flex flex-col gap-2 text-neutral-700 leading-relaxed marker:text-brand-600">
                                    {sec.list.map((item) => <li key={item} className="pl-1">{item}</li>)}
                                </ul>
                            )}

                            {sec.extra && <p className="text-neutral-700 leading-relaxed">{sec.extra}</p>}

                            {sec.table && (
                                <dl className="border-t border-neutral-200">
                                    {sec.table.map((row) => (
                                        <div key={row.categoria} className="grid sm:grid-cols-[12rem_minmax(0,1fr)] gap-x-6 gap-y-1 py-4 border-b border-neutral-200">
                                            <dt className="font-semibold text-neutral-900">{row.categoria}</dt>
                                            <dd className="text-neutral-700 leading-relaxed">
                                                <p>{row.ejemplos}</p>
                                                <p className="mt-1"><span className="font-medium text-neutral-900">Finalidad:</span> {row.finalidad}</p>
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            )}

                            {sec.rights && (
                                <ul className="list-disc pl-5 flex flex-col gap-2 text-neutral-700 leading-relaxed marker:text-brand-600">
                                    {sec.rights.map((right) => (
                                        <li key={right.label} className="pl-1">
                                            <strong className="font-semibold text-neutral-900">{right.label}</strong> {right.desc}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {sec.linkHref && (
                                <Link href={sec.linkHref} className="self-start font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                                    {sec.linkLabel}
                                </Link>
                            )}
                        </section>
                    ))}
                </div>

                <section className="mt-16 pt-10 border-t border-neutral-200">
                    <h2 className="font-display text-xl md:text-2xl font-bold text-neutral-900 mb-3">{contactTitle}</h2>
                    <p className="text-neutral-700 leading-relaxed mb-5">{contactText}</p>
                    <Link href="/contacto"
                        className="inline-flex px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition-colors">
                        Ir al formulario de contacto
                    </Link>
                    {children}
                </section>
            </div>
        </div>
    );
}
