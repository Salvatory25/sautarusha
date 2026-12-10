import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items, light = false }: { items: BreadcrumbItem[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className={`flex flex-wrap items-center gap-1.5 text-xs font-medium ${light ? 'text-slate-300' : 'text-slate-500'}`}>
        <li>
          <Link to="/" className={light ? 'hover:text-white transition-colors' : 'hover:text-[#003580] transition-colors'}>
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            {item.to ? (
              <Link
                to={item.to}
                className={light ? 'hover:text-white transition-colors' : 'hover:text-[#003580] transition-colors'}
              >
                {item.label}
              </Link>
            ) : (
              <span className={light ? 'text-white font-semibold' : 'text-[#003580] font-semibold'} aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
