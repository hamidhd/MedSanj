import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, History, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ToolsDirectory } from './components/ToolsDirectory';
import {
  FerritinTool,
  HemoglobinTool,
  PotassiumTool,
  ThyroidTshTool,
} from './components/tools/BloodEndocrineTools';
import {
  ColposcopyBiopsyTool,
  EstradiolE2Tool,
  HpvPapTool,
  PcosUltrasoundTool,
} from './components/tools/GynecologyTools';
import {
  AstAltTool,
  BmiTool,
  BmrTdeeTool,
  DailyWaterTool,
  Fib4Tool,
  IdealWeightTool,
} from './components/tools/LiverMetabolicTools';
import {
  BiologicalAgeTool,
  SocialAnxietyTool,
} from './components/tools/LongevityMentalTools';
import {
  CreatinineClearanceTool,
  PregnancyRenalTool,
  SerumCreatinineTool,
  UrinalysisCastTool,
} from './components/tools/RenalTools';
import { CATEGORIES, getToolById, TOOLS_CATALOG } from './data/toolsCatalog';
import { HistoryEntry, ToolCategory, ToolId } from './types/medical';

const HISTORY_KEY = 'medsanj_history_v1';
const THEME_KEY = 'medsanj_theme_v1';

export default function App() {
  const [view, setView] = useState<'directory' | 'tool'>('tool');
  const [activeToolId, setActiveToolId] = useState<ToolId>('creatinine-clearance');
  const [directoryCategory, setDirectoryCategory] = useState<ToolCategory | 'all'>('all');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  const handleSaveHistory = (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const item: HistoryEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp,
    };
    setHistory((prev) => [item, ...prev].slice(0, 50));
  };

  const handleOpenTool = (id: ToolId) => {
    setActiveToolId(id);
    setView('tool');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavCategory = (cat: ToolCategory | 'all') => {
    setDirectoryCategory(cat);
    setView('directory');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTool = getToolById(activeToolId);

  const groupedSidebar = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    return CATEGORIES.map((cat) => ({
      ...cat,
      tools: TOOLS_CATALOG.filter(
        (t) =>
          t.category === cat.id &&
          (!q ||
            t.title.toLowerCase().includes(q) ||
            t.shortTitle.toLowerCase().includes(q) ||
            t.formulaName.toLowerCase().includes(q))
      ),
    })).filter((g) => g.tools.length > 0);
  }, [sidebarQuery]);

  const renderActiveTool = () => {
    const props = { onSaveHistory: handleSaveHistory };
    switch (activeToolId) {
      case 'creatinine-clearance':
        return <CreatinineClearanceTool {...props} />;
      case 'serum-creatinine':
        return <SerumCreatinineTool {...props} />;
      case 'urinalysis-cast':
        return <UrinalysisCastTool {...props} />;
      case 'pregnancy-renal':
        return <PregnancyRenalTool {...props} />;
      case 'fib-4':
        return <Fib4Tool {...props} />;
      case 'ast-alt':
        return <AstAltTool {...props} />;
      case 'bmi':
        return <BmiTool {...props} />;
      case 'bmr-tdee':
        return <BmrTdeeTool {...props} />;
      case 'ideal-weight':
        return <IdealWeightTool {...props} />;
      case 'daily-water':
        return <DailyWaterTool {...props} />;
      case 'hemoglobin':
        return <HemoglobinTool {...props} />;
      case 'ferritin':
        return <FerritinTool {...props} />;
      case 'potassium':
        return <PotassiumTool {...props} />;
      case 'thyroid-tsh':
        return <ThyroidTshTool {...props} />;
      case 'hpv-pap':
        return <HpvPapTool {...props} />;
      case 'colposcopy-biopsy':
        return <ColposcopyBiopsyTool {...props} />;
      case 'pcos-ultrasound':
        return <PcosUltrasoundTool {...props} />;
      case 'estradiol-e2':
        return <EstradiolE2Tool {...props} />;
      case 'biological-age':
        return <BiologicalAgeTool {...props} />;
      case 'social-anxiety':
        return <SocialAnxietyTool {...props} />;
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="space-y-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="جستجو بین ۲۰ ابزار..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-3 text-xs text-slate-900 outline-none focus:border-[#0D7377] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => handleNavCategory('all')}
            className="cursor-pointer font-medium hover:text-[#0D7377] dark:hover:text-teal-400"
          >
            نمای فهرست همه ابزارها
          </button>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={dark ? 'حالت روشن' : 'حالت تیره'}
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{dark ? 'روشن' : 'تیره'}</span>
          </button>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto p-3" aria-label="فهرست ابزارهای بالینی">
        {groupedSidebar.map((group) => (
          <div key={group.id} className="space-y-1">
            <div className="px-2.5 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {group.label}
            </div>
            {group.tools.map((tool) => {
              const isActive = view === 'tool' && activeToolId === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleOpenTool(tool.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-right text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0D7377] text-white dark:bg-teal-600'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="truncate">{tool.shortTitle}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FB] text-slate-900 dark:bg-[#0B1117] dark:text-slate-100">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-[#111822]/95 lg:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavCategory('all')}
          className="cursor-pointer text-xl font-bold tracking-tight whitespace-nowrap shrink-0 text-[#0D7377] dark:text-teal-400"
        >
          مِدسِنج
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 lg:flex">
          <button
            type="button"
            onClick={() => handleNavCategory('all')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-[#0D7377] hover:underline underline-offset-8 dark:hover:text-teal-300"
          >
            همه ابزارها
          </button>
          <button
            type="button"
            onClick={() => handleNavCategory('renal')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-[#0D7377] hover:underline underline-offset-8 dark:hover:text-teal-300"
          >
            کلیه و ادرار
          </button>
          <button
            type="button"
            onClick={() => handleNavCategory('liver-metabolic')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-[#0D7377] hover:underline underline-offset-8 dark:hover:text-teal-300"
          >
            کبد و متابولیسم
          </button>
          <button
            type="button"
            onClick={() => handleNavCategory('blood-endocrine')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-[#0D7377] hover:underline underline-offset-8 dark:hover:text-teal-300"
          >
            خون و تیروئید
          </button>
          <button
            type="button"
            onClick={() => handleNavCategory('gynecology')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-[#0D7377] hover:underline underline-offset-8 dark:hover:text-teal-300"
          >
            زنان و هورمون‌ها
          </button>
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger inside responsive slot) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0D7377] px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 text-white transition-colors hover:bg-[#0A5C5F]"
          >
            <History className="h-3.5 w-3.5" />
            <span>سوابق محاسبات</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="فهرست ابزارها"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile slide-over tool selector */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 top-16 bg-slate-950/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111822]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="mx-auto flex w-full max-w-[1440px]">
        {/* Persistent Desktop Sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-l border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-[#111822]">
          {sidebarContent}
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {view === 'directory' ? (
            <ToolsDirectory
              initialCategory={directoryCategory}
              onSelectTool={handleOpenTool}
            />
          ) : (
            <div className="space-y-6">
              {/* Tool Header — Clean unboxed metadata with · separators */}
              <div className="space-y-2 border-b border-slate-200 pb-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => handleNavCategory(activeTool.category)}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0D7377] dark:hover:text-teal-400"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>{activeTool.categoryLabel}</span>
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{activeTool.sourceRef}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px]" dir="ltr">
                    {activeTool.formulaName}
                  </span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {activeTool.title}
                </h1>
                <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeTool.summary}
                </p>
              </div>

              {renderActiveTool()}
            </div>
          )}

          {/* Quiet Medical Disclaimer Footer */}
          <footer className="mt-12 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <p>
              این سامانه بر پایه معادلات ریاضی و راهنماهای معتبر بین‌المللی (NKF، WHO، ACG، ASCCP، UKKA، PCOS 2023 و NIMH) طراحی شده و صرفاً جنبه آموزشی و کمک‌تصمیمی بالینی دارد؛ نتیجه محاسبات جایگزین معاینه و تشخیص نهایی پزشک معالج نیست.
            </p>
          </footer>
        </main>
      </div>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        entries={history}
        onDelete={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => setHistory([])}
        onOpenTool={handleOpenTool}
      />
    </div>
  );
}
