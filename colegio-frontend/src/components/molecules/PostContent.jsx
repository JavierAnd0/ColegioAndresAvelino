/*
 * Muestra el contenido de un post escrito con la barra de RichTextarea:
 * ## y ### (títulos), **negrita**, _cursiva_, <u>subrayado</u>,
 * [texto](url), listas con "- " o "1. " y citas con "> ".
 * Todo se convierte en elementos de React: nunca se inserta HTML.
 */

const INLINE_SOURCE = /\*\*(.+?)\*\*|<u>(.+?)<\/u>|\[([^\]]+)\]\(([^)\s]+)\)|(^|[\s(¿¡"'])_([^_\n]+?)_(?=$|[\s.,;:!?)"'])/g;

function safeHref(url) {
    const u = url.trim();
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (u.startsWith('/') && !u.startsWith('//')) return u;
    return null;
}

function renderInline(text, keyBase = 'i') {
    const out = [];
    let last = 0;
    let n = 0;
    // Una expresión nueva por llamada: la recursión no debe compartir lastIndex
    const re = new RegExp(INLINE_SOURCE.source, 'g');
    let m = re.exec(text);
    while (m) {
        const key = `${keyBase}-${n++}`;
        let start = m.index;
        if (m[6] !== undefined) {
            // La cursiva captura el carácter previo (espacio, paréntesis...): se conserva como texto
            start += m[5].length;
        }
        if (start > last) out.push(text.slice(last, start));

        if (m[1] !== undefined) {
            out.push(<strong key={key} className="font-semibold text-neutral-800">{renderInline(m[1], key)}</strong>);
        } else if (m[2] !== undefined) {
            out.push(<u key={key}>{renderInline(m[2], key)}</u>);
        } else if (m[3] !== undefined) {
            const href = safeHref(m[4]);
            if (href) {
                const external = !href.startsWith('/');
                out.push(
                    <a key={key} href={href}
                        className="text-brand-700 underline underline-offset-2 hover:text-brand-800"
                        {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
                        {renderInline(m[3], key)}
                    </a>
                );
            } else {
                // URL no permitida (por ejemplo el "url" que deja la barra sin reemplazar): solo el texto
                out.push(...[].concat(renderInline(m[3], key)));
            }
        } else if (m[6] !== undefined) {
            out.push(<em key={key}>{renderInline(m[6], key)}</em>);
        }
        last = re.lastIndex;
        m = re.exec(text);
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
}

const bodyText = 'text-neutral-700 text-[1.0625rem] leading-[1.85]';

export default function PostContent({ content }) {
    if (!content) return null;
    const lines = content.split('\n');
    const elements = [];
    let list = null; // { ordered, items: [] }

    const flushList = (key) => {
        if (!list) return;
        const Tag = list.ordered ? 'ol' : 'ul';
        elements.push(
            <Tag key={`list-${key}`}
                className={`my-6 pl-6 space-y-2.5 ${list.ordered ? 'list-decimal' : 'list-disc marker:text-brand-600'}`}>
                {list.items.map((item, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: los ítems no tienen id y su orden no cambia
                    <li key={i} className={`${bodyText} pl-1`}>{renderInline(item, `li-${key}-${i}`)}</li>
                ))}
            </Tag>
        );
        list = null;
    };

    lines.forEach((line, i) => {
        const t = line.trim();
        if (!t) { flushList(i); return; }

        const bullet = t.match(/^[-*]\s+(.*)$/);
        const numbered = t.match(/^\d+[.)]\s+(.*)$/);
        if (bullet || numbered) {
            const ordered = !!numbered;
            if (list && list.ordered !== ordered) flushList(i);
            if (!list) list = { ordered, items: [] };
            list.items.push((bullet || numbered)[1]);
            return;
        }
        flushList(i);

        if (t.startsWith('### ')) {
            elements.push(
                <h3 key={i} className="font-display font-semibold text-neutral-900 text-xl leading-tight mt-8 mb-3">
                    {renderInline(t.slice(4), `h-${i}`)}
                </h3>
            );
        } else if (t.startsWith('## ') || t.startsWith('# ')) {
            // Un "# " dentro del texto se muestra como h2: la página ya tiene su h1 (el título)
            elements.push(
                <h2 key={i} className="font-display font-bold text-neutral-900 text-2xl md:text-3xl leading-tight mt-10 mb-4 first:mt-0">
                    {renderInline(t.replace(/^#{1,2}\s+/, ''), `h-${i}`)}
                </h2>
            );
        } else if (t.startsWith('> ')) {
            elements.push(
                <blockquote key={i} className="border-l-4 border-brand-500 pl-5 py-1 my-7 italic text-neutral-600 text-lg leading-relaxed">
                    {renderInline(t.slice(2), `q-${i}`)}
                </blockquote>
            );
        } else {
            elements.push(
                <p key={i} className={`${bodyText} my-4`}>{renderInline(t, `p-${i}`)}</p>
            );
        }
    });
    flushList('end');
    return <div>{elements}</div>;
}
