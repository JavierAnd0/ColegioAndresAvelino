const UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

/**
 * Atributos src y srcSet para una foto subida desde el panel: Cloudinary la entrega
 * en el ancho y el formato que necesita cada pantalla. Otras direcciones quedan igual.
 */
export function photoSources(url, widths) {
    const [, base, file] = UPLOAD.exec(url || '') || [];
    if (!base) return { src: url };
    const at = (width) => `${base}f_auto,q_auto,c_limit,w_${width}/${file}`;
    return { src: at(widths.at(-1)), srcSet: widths.map((w) => `${at(w)} ${w}w`).join(', ') };
}
