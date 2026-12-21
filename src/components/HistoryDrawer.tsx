import React from 'react';
import { Copy, Trash2, X } from 'lucide-react';
import { HistoryEntry, ToolId } from '../types/medical';
import { getSeverityStyle } from './shared/ClinicalUI';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: HistoryEntry[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onOpenTool: (toolId: ToolId) => void;
}

export function HistoryDrawer({
  open,
  onClose,
  entries,
  onDelete,
  onClearAll,
  onOpenTool,
}: HistoryDrawerProps) {
  if (!open) return null;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-start" role="dialog" aria-modal="true" aria-label="سوابق محاسبات ذخیره‌شده">
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111822]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              سوابق محاسبات
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              ذخیره‌شده فقط روی مرورگر شما ({entries.length} مورد)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {entries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                هنوز محاسبه‌ای ذخیره نشده است
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                پس از انجام هر محاسبه، با زدن دکمه «ذخیره در سوابق» می‌توانید نتیجه را اینجا نگه دارید.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((item) => {
                const st = getSeverityStyle(item.severity);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenTool(item.toolId);
                          onClose();
                        }}
                        className="cursor-pointer text-right text-sm font-semibold text-slate-900 hover:text-[#0D7377] dark:text-slate-100 dark:hover:text-teal-400"
                      >
                        {item.toolTitle}
                      </button>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums" dir="ltr">
                        {item.timestamp}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5" dir="ltr">
                        <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-white">
                          {item.primaryValue}
                        </span>
                        {item.primaryUnit && (
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {item.primaryUnit}
                          </span>
                        )}
                      </div>
                      <span className={`text-xs font-medium ${st.text}`}>{item.classification}</span>
                    </div>

                    <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.summaryText)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Copy className="h-3 w-3" />
                        <span>کپی</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {entries.length > 0 && (
          <div className="border-t border-slate-200 px-5 py-3 dark:border-slate-800">
            <button
              type="button"
              onClick={onClearAll}
              className="w-full cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              پاک کردن تمام سوابق
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
