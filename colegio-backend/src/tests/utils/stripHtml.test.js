import { stripHtml } from '../../utils/stripHtml.js';

describe('stripHtml', () => {
  test('quita las etiquetas y normaliza los espacios', () => {
    expect(stripHtml('<p>Un  <b>cuento</b></p>\n\n<p>corto</p>')).toBe('Un cuento corto');
  });

  test('descarta el contenido de script, style y xmp', () => {
    expect(stripHtml('<script>alert(1)</script><style>a{}</style>ok')).toBe('ok');
    expect(stripHtml('<xmp><script>alert(1)</script></xmp>ok')).toBe('ok');
  });

  test('no deja etiquetas aunque vengan escapadas', () => {
    expect(stripHtml('&lt;script&gt;alert(1)&lt;/script&gt;')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  test('devuelve texto vacío si no hay contenido', () => {
    expect(stripHtml(undefined)).toBe('');
    expect(stripHtml('')).toBe('');
  });
});
