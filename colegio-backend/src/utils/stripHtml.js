import { Parser } from 'htmlparser2';

// Etiquetas cuyo contenido no es texto para el lector: se descarta entero
const NON_TEXT_TAGS = new Set(['script', 'style', 'textarea', 'option', 'xmp']);

const escapeText = (text) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Convierte HTML en texto plano con un parser real (no regex).
 * El texto sale escapado: nunca contiene etiquetas.
 */
export function stripHtml(html) {
    if (!html) return '';
    let text = '';
    let skipDepth = 0;

    const parser = new Parser({
        onopentagname(name) {
            if (NON_TEXT_TAGS.has(name)) skipDepth++;
        },
        ontext(chunk) {
            if (skipDepth === 0) text += chunk;
        },
        onclosetag(name) {
            if (NON_TEXT_TAGS.has(name)) skipDepth--;
        },
    }, { decodeEntities: true });
    parser.end(String(html));

    return escapeText(text).replace(/\s+/g, ' ').trim();
}
