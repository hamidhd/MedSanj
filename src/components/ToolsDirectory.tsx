import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { CATEGORIES, TOOLS_CATALOG } from '../data/toolsCatalog';
import { ToolCategory, ToolId } from '../types/medical';

interface ToolsDirectoryProps {
  initialCategory?: ToolCategory | 'all';
  onSelectTool: (id: ToolId) => void;
}

export function ToolsDirectory({ initialCategory = 'all', onSelectTool }: ToolsDirectoryProps) {
  const [category, setCategory] = useState<ToolCategory | 'all'>(initialCategory);
  const [query, setQuery] = useState('');

  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const catOk = category === 'all' || tool.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.formulaName.toLowerCase().includes(q) ||
        tool.sourceRef.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
        <p className="text-xs font-medium text-[#0D7377] dark:text-teal-400">
          مرجع محاسبات و تفسیر آزمایش‌ها · ۲۰ ابزار مبتنی بر فرمول‌های جهانی
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          فهرست جامع ابزارهای بالینی مِدسِنج
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          هر ابزار با معادله ریاضی دقیق، تبدیل خودکار واحدهای آزمایشگاهی، مقیاس بصری کالیبره‌شده و منبع علمی معتبر (NKF، WHO، ACG، ASCCP، UKKA، NIMH و مقالات داوری‌شده) پیاده‌سازی شده است.
        </p>
      </div>

      {/* Filter & search controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              category === 'all'
                ? 'bg-white text-[#0D7377] shadow-xs dark:bg-[#111822] dark:text-teal-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            همه (۲۰)
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat.id
                  ? 'bg-white text-[#0D7377] shadow-xs dark:bg-[#111822] dark:text-teal-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام ابزار یا فرمول..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-3 text-xs text-slate-900 outline-none transition-colors focus:border-[#0D7377] focus:ring-2 focus:ring-[#0D7377]/15 dark:border-slate-700 dark:bg-[#111822] dark:text-slate-100"
          />
        </div>
      </div>

      {/* Grid of tools — clean hairline cards, zero pills */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((tool, index) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => onSelectTool(tool.id)}
            className="group flex h-full cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-right transition-colors hover:border-[#0D7377]/60 dark:border-slate-800 dark:bg-[#111822] dark:hover:border-teal-600"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>{tool.categoryLabel}</span>
                <span className="font-mono tabular-nums" dir="ltr">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900 transition-colors group-hover:text-[#0D7377] dark:text-slate-100 dark:group-hover:text-teal-300">
                {tool.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {tool.summary}
              </p>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
              <div className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                {tool.formulaName}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="truncate text-slate-500 dark:text-slate-400">{tool.sourceRef}</span>
                <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#0D7377] dark:text-teal-400">
                  <span>باز کردن</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#111822]">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            ابزاری با این عبارت پیدا نشد.
          </p>
        </div>
      )}
    </div>
  );
}
