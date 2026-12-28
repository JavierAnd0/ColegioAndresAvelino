import { categoryLabel, categoryPillStyle } from '@/lib/blogCategories';

export default function CategoryPill({ category, className = '' }) {
    const style = categoryPillStyle[category] || categoryPillStyle.general;
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${style} ${className}`}>
            {categoryLabel(category)}
        </span>
    );
}
