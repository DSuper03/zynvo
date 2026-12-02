import Link from 'next/link';
import { breadcrumbJsonLd } from '@/lib/seo/structuredData';

export default function Breadcrumbs({
  items,
  tone = 'dark',
}: {
  items: { name: string; path: string }[];
  tone?: 'dark' | 'light';
}) {
  const link = tone === 'light' ? 'text-amber-800 hover:underline' : 'text-yellow-400 hover:underline';
  const current = tone === 'light' ? 'text-zinc-900' : 'text-zinc-200';
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(items)).replace(/</g, '\\u003c'),
        }}
      />
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-zinc-500">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {last ? (
                <span className={current} aria-current="page">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className={link}>
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
