import Link from 'next/link';
import { LuNewspaper } from 'react-icons/lu';
import CategoryPill from '@/components/molecules/CategoryPill';

const formatDate = (date) =>
  new Date(date).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' });

export default function BlogCard({ post }) {
  const { title, excerpt, featuredImage, category, author, publishedAt, slug } = post;

  return (
    <Link href={`/blog/${slug}`} className="block group h-full">
      <article className="bg-white rounded-2xl border border-neutral-200 overflow-hidden
        hover:border-neutral-400 transition-colors duration-200 h-full flex flex-col">

        <div className="relative overflow-hidden aspect-[16/9] flex-shrink-0 bg-neutral-100">
          {featuredImage?.url ? (
            <img
              src={featuredImage.url}
              alt={featuredImage.alt || title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <LuNewspaper className="w-10 h-10 text-neutral-300" aria-hidden="true" />
            </div>
          )}
          <CategoryPill category={category} className="absolute top-3 left-3" />
        </div>

        <div className="p-4 flex flex-col gap-2 flex-1">
          <time dateTime={publishedAt} className="text-xs text-neutral-600">{formatDate(publishedAt)}</time>
          <h3 className="font-display font-semibold text-neutral-900 leading-snug line-clamp-2
            group-hover:text-brand-700 transition-colors">{title}</h3>
          <p className="text-sm text-neutral-600 line-clamp-2 flex-1 leading-relaxed">{excerpt}</p>
          <p className="pt-2.5 mt-auto border-t border-neutral-100 text-xs text-neutral-600 truncate">
            {author?.name || 'Docente'}
          </p>
        </div>
      </article>
    </Link>
  );
}
