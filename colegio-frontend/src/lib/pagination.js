// Números de página visibles: 1 … 4 5 6 … 12
export function pageItems(page, pages) {
    const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
    const sorted = [...set].sort((a, b) => a - b);
    const items = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) items.push(`gap-${p}`);
        items.push(p);
    });
    return items;
}
