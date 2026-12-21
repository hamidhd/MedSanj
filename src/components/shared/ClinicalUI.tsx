import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Info,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { ClinicalSeverity, FormulaStep, ScaleZone } from '../../types/medical';

export function getSeverityStyle(severity: ClinicalSeverity) {
  switch (severity) {
    case 'normal':
      return {
        text: 'text-emerald-700 dark:text-emerald-400',
        surface: 'bg-emerald-50 dark:bg-emerald-950/40',
        border: 'border-emerald-200 dark:border-emerald-900/60',
        bar: '#059669',
        barSoft: 'bg-emerald-500',
        Icon: CheckCircle2,
      };
    case 'info':
      return {
        text: 'text-teal-700 dark:text-teal-400',
        surface: 'bg-teal-50 dark:bg-teal-950/40',
        border: 'border-teal-200 dark:border-teal-900/60',
        bar: '#0D7377',
        barSoft: 'bg-teal-600',
        Icon: Info,
      };
    case 'warning':
      return {
        text: 'text-amber-700 dark:text-amber-400',
        surface: 'bg-amber-50 dark:bg-amber-950/40',
        border: 'border-amber-200 dark:border-amber-900/60',
        bar: '#D97706',
        barSoft: 'bg-amber-500',
        Icon: AlertTriangle,
      };
    case 'elevated':
      return {
        text: 'text-orange-700 dark:text-orange-400',
        surface: 'bg-orange-50 dark:bg-orange-950/40',
        border: 'border-orange-200 dark:border-orange-900/60',
        bar: '#EA580C',
        barSoft: 'bg-orange-500',
        Icon: AlertCircle,
      };
    case 'critical':
      return {
        text: 'text-rose-700 dark:text-rose-400',
        surface: 'bg-rose-50 dark:bg-rose-950/40',
        border: 'border-rose-200 dark:border-rose-900/60',
        bar: '#E11D48',
        barSoft: 'bg-rose-600',
        Icon: ShieldAlert,
      };
  }
}

export function ConsoleLayout({
  inputs,
  results,
}: {
  inputs: React.ReactNode;
  results: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111822] lg:col-span-5">
        {inputs}
      </div>
      <div className="space-y-5 lg:col-span-7">{results}</div>
    </div>
  );
}

export function InputSectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b border-slate-100 pb-2 text-xs font-semibold text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
      {children}
    </h3>
  );
}

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  unit?: string;
  units?: { value: string; label: string }[];
  selectedUnit?: string;
  onUnitChange?: (unit: string) => void;
  step?: string;
  min?: number;
  max?: number;
  placeholder?: string;
  hint?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  unit,
  units,
  selectedUnit,
  onUnitChange,
  step = 'any',
  min,
  max,
  placeholder,
  hint,
}: NumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</label>
        {hint && (
          <span className="text-xs text-slate-400 dark:text-slate-500">{hint}</span>
        )}
      </div>
      <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 transition-colors focus-within:border-[#0D7377] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0D7377]/15 dark:border-slate-700/80 dark:bg-slate-900/60 dark:focus-within:border-teal-500 dark:focus-within:bg-slate-900">
        <input
          type="number"
          inputMode="decimal"
          dir="ltr"
          value={value}
          step={step}
          min={min}
          max={max}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-left font-mono text-sm font-medium text-slate-900 tabular-nums outline-none placeholder:text-slate-400 dark:text-slate-100"
        />
        {units && units.length > 0 && onUnitChange ? (
          <select
            dir="ltr"
            value={selectedUnit}
            onChange={(e) => onUnitChange(e.target.value)}
            aria-label={`واحد ${label}`}
            className="shrink-0 cursor-pointer border-r border-slate-200 bg-slate-100/90 px-2.5 font-mono text-xs font-medium text-slate-700 outline-none hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {units.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        ) : unit ? (
          <span
            dir="ltr"
            className="flex shrink-0 items-center border-r border-slate-200 bg-slate-100/70 px-3 font-mono text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400"
          >
            {unit}
          </span>
        ) : null}
      </div>
    </div>
  );
}

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  columns,
}: {
  label?: string;
  options: SelectOption<T>[];
  value: T;
  onChange: (val: T) => void;
  columns?: number;
}) {
  const gridClass = columns
    ? columns === 2
      ? 'grid grid-cols-2'
      : columns === 3
        ? 'grid grid-cols-3'
        : 'grid grid-cols-2 sm:grid-cols-4'
    : 'flex flex-wrap';

  return (
    <div className="space-y-1.5">
      {label && (
        <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          {label}
        </span>
      )}
      <div
        className={`${gridClass} gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80`}
        role="group"
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`min-h-[38px] flex-1 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                active
                  ? 'bg-white text-[#0D7377] shadow-xs dark:bg-[#111822] dark:text-teal-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#0D7377] focus:bg-white focus:ring-2 focus:ring-[#0D7377]/15 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function PresetBar({
  presets,
}: {
  presets: { label: string; onClick: () => void }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
      <span className="text-slate-400 dark:text-slate-500">نمونه‌های آماده:</span>
      {presets.map((p, idx) => (
        <React.Fragment key={p.label}>
          {idx > 0 && <span className="text-slate-300 dark:text-slate-700">·</span>}
          <button
            type="button"
            onClick={p.onClick}
            className="cursor-pointer font-medium text-[#0D7377] underline-offset-4 hover:underline dark:text-teal-400"
          >
            {p.label}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}

export function ResultHero({
  label,
  value,
  unit,
  classification,
  severity,
  subtitle,
  secondaryMetrics,
}: {
  label: string;
  value: string;
  unit?: string;
  classification: string;
  severity: ClinicalSeverity;
  subtitle?: string;
  secondaryMetrics?: { label: string; value: string; unit?: string }[];
}) {
  const style = getSeverityStyle(severity);
  const Icon = style.Icon;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111822]">
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <div className="flex items-baseline gap-2" dir="ltr">
              <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {value}
              </span>
              {unit && (
                <span className="font-mono text-sm font-medium text-slate-500 dark:text-slate-400">
                  {unit}
                </span>
              )}
            </div>
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${style.surface} ${style.border} ${style.text}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{classification}</span>
          </div>
        </div>
        {subtitle && (
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        )}
      </div>

      {secondaryMetrics && secondaryMetrics.length > 0 && (
        <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-100 border-t border-slate-100 bg-slate-50/70 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/40 sm:grid-cols-3">
          {secondaryMetrics.map((m) => (
            <div key={m.label} className="px-4 py-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</p>
              <div className="mt-0.5 flex items-baseline justify-end gap-1" dir="ltr">
                <span className="font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {m.value}
                </span>
                {m.unit && (
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {m.unit}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Calibrated clinical reference scale rendered as crisp inline SVG.
 * Left-to-right mathematically aligned for universal scientific clarity.
 */
export function RangeScaleSVG({
  title,
  value,
  min,
  max,
  zones,
  unit,
}: {
  title?: string;
  value: number;
  min: number;
  max: number;
  zones: ScaleZone[];
  unit?: string;
}) {
  const span = Math.max(max - min, 0.0001);
  const clamped = Math.min(Math.max(value, min), max);
  const pct = ((clamped - min) / span) * 100;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111822]">
      {title && (
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">{title}</span>
          <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400" dir="ltr">
            {Number.isFinite(value) ? value.toFixed(2).replace(/\.00$/, '') : '—'} {unit ?? ''}
          </span>
        </div>
      )}

      <div dir="ltr" className="relative select-none">
        <svg viewBox="0 0 600 58" className="h-auto w-full overflow-visible" role="img" aria-label={title ?? 'مقیاس مرجع'}>
          {/* Track zones */}
          <defs>
            <clipPath id="scale-clip">
              <rect x="0" y="18" width="600" height="12" rx="6" />
            </clipPath>
          </defs>
          <g clipPath="url(#scale-clip)">
            {zones.map((z, i) => {
              const x1 = ((Math.max(z.min, min) - min) / span) * 600;
              const x2 = ((Math.min(z.max, max) - min) / span) * 600;
              const w = Math.max(0, x2 - x1);
              const color = getSeverityStyle(z.severity).bar;
              return (
                <rect
                  key={`${z.label}-${i}`}
                  x={x1}
                  y="18"
                  width={w}
                  height="12"
                  fill={color}
                  fillOpacity="0.82"
                />
              );
            })}
          </g>

          {/* Subtle dividers between zones */}
          {zones.slice(1).map((z, i) => {
            const x = ((Math.max(z.min, min) - min) / span) * 600;
            return (
              <line
                key={`div-${i}`}
                x1={x}
                y1="17"
                x2={x}
                y2="31"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            );
          })}

          {/* Marker */}
          {Number.isFinite(value) && (
            <g transform={`translate(${(pct / 100) * 600}, 0)`}>
              <polygon points="0,15 -6,5 6,5" fill="#0f172a" className="dark:fill-white" />
              <line
                x1="0"
                y1="15"
                x2="0"
                y2="34"
                stroke="#0f172a"
                strokeWidth="2.5"
                className="dark:stroke-white"
              />
            </g>
          )}

          {/* Zone boundary numeric ticks */}
          <text x="0" y="50" fontSize="11" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
            {min}
          </text>
          {zones.slice(1).map((z, i) => {
            const x = ((Math.max(z.min, min) - min) / span) * 600;
            if (x < 30 || x > 565) return null;
            return (
              <text
                key={`tick-${i}`}
                x={x}
                y="50"
                textAnchor="middle"
                fontSize="11"
                fill="#64748b"
                fontFamily="IBM Plex Mono, monospace"
              >
                {z.min}
              </text>
            );
          })}
          <text
            x="600"
            y="50"
            textAnchor="end"
            fontSize="11"
            fill="#64748b"
            fontFamily="IBM Plex Mono, monospace"
          >
            {max}
          </text>
        </svg>

        {/* Legend underneath */}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400" dir="rtl">
          {zones.map((z, idx) => (
            <span key={`${z.label}-leg-${idx}`} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-xs"
                style={{ backgroundColor: getSeverityStyle(z.severity).bar }}
                aria-hidden="true"
              />
              <span>{z.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FormulaCard({
  title = 'مبنای علمی و فرمول محاسبه',
  reference,
  steps,
}: {
  title?: string;
  reference: string;
  steps: FormulaStep[];
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111822]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
        <span className="text-xs text-slate-500 dark:text-slate-400">{reference}</span>
      </div>
      <div className="mt-3 space-y-3">
        {steps.map((s) => (
          <div key={s.label} className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
            <div
              dir="ltr"
              className="overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed text-slate-800 dark:bg-slate-900/80 dark:text-slate-200"
            >
              {s.equation}
            </div>
            {s.detail && (
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {s.detail}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function InterpretationPanel({
  title = 'تحلیل و نکات بالینی',
  points,
  actionNote,
  summaryText,
  onSave,
  onReset,
}: {
  title?: string;
  points: string[];
  actionNote?: string;
  summaryText: string;
  onSave?: () => void;
  onReset?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
    }
  };

  const handleSave = () => {
    if (!onSave) return;
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111822]">
      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {points.map((pt, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D7377] dark:bg-teal-400" />
            <span>{pt}</span>
          </li>
        ))}
      </ul>

      {actionNote && (
        <div className="mt-4 rounded-lg bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
          <span className="font-semibold text-slate-800 dark:text-slate-100">توصیه پیگیری: </span>
          {actionNote}
        </div>
      )}

      <div className="no-print mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'کپی شد' : 'کپی خلاصه'}</span>
        </button>

        {onSave && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0D7377] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0A5C5F]"
          >
            {saved ? (
              <BookmarkCheck className="h-3.5 w-3.5" />
            ) : (
              <BookmarkPlus className="h-3.5 w-3.5" />
            )}
            <span>{saved ? 'ذخیره شد' : 'ذخیره در سوابق'}</span>
          </button>
        )}

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بازنشانی</span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Schematic inline SVG urinary cast microscope visuals (StatPearls Atlas)
 */
export function CastIllustrationSVG({
  type,
}: {
  type: 'hyaline' | 'granular' | 'rbc' | 'wbc' | 'waxy' | 'fatty' | 'epithelial' | 'broad';
}) {
  return (
    <svg
      viewBox="0 0 180 76"
      className="h-16 w-full rounded-lg border border-slate-200 bg-[#F4F6F9] dark:border-slate-700 dark:bg-slate-900"
      aria-label={`طرح شماتیک سیلندر ${type}`}
    >
      {/* Subtle microscope field grid */}
      <circle cx="90" cy="38" r="56" fill="none" stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" />

      {type === 'hyaline' && (
        <rect
          x="32"
          y="25"
          width="116"
          height="26"
          rx="13"
          fill="rgba(203,213,225,0.45)"
          stroke="rgba(148,163,184,0.75)"
          strokeWidth="1.5"
        />
      )}

      {type === 'granular' && (
        <g>
          <rect x="30" y="24" width="120" height="28" rx="13" fill="#B45309" fillOpacity="0.32" stroke="#92400E" strokeWidth="1.5" />
          {Array.from({ length: 28 }).map((_, i) => (
            <circle
              key={i}
              cx={42 + ((i * 19) % 98)}
              cy={30 + ((i * 11) % 16)}
              r={1.4 + (i % 3) * 0.5}
              fill="#78350F"
              fillOpacity="0.7"
            />
          ))}
        </g>
      )}

      {type === 'rbc' && (
        <g>
          <rect x="30" y="24" width="120" height="28" rx="12" fill="rgba(225,29,72,0.16)" stroke="#BE123C" strokeWidth="1.4" />
          {[46, 60, 74, 88, 102, 116, 130].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i % 2 === 0 ? 33 : 42} r="6.2" fill="#E11D48" fillOpacity="0.78" stroke="#9F1239" strokeWidth="0.9" />
              <circle cx={cx} cy={i % 2 === 0 ? 33 : 42} r="2.2" fill="#FDA4AF" fillOpacity="0.5" />
            </g>
          ))}
        </g>
      )}

      {type === 'wbc' && (
        <g>
          <rect x="30" y="24" width="120" height="28" rx="12" fill="rgba(13,115,119,0.15)" stroke="#0D7377" strokeWidth="1.4" />
          {[48, 64, 80, 96, 112, 128].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i % 2 === 0 ? 34 : 41} r="7" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
              <path
                d={`M${cx - 3},${i % 2 === 0 ? 33 : 40} Q${cx},${i % 2 === 0 ? 30 : 37} ${cx + 3},${i % 2 === 0 ? 35 : 42}`}
                fill="none"
                stroke="#334155"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      )}

      {type === 'waxy' && (
        <path
          d="M28,22 L70,22 L73,30 L78,22 L152,22 L150,54 L118,54 L115,46 L110,54 L28,54 Z"
          fill="rgba(148,163,184,0.48)"
          stroke="#475569"
          strokeWidth="2"
        />
      )}

      {type === 'fatty' && (
        <g>
          <rect x="30" y="24" width="120" height="28" rx="12" fill="rgba(234,179,8,0.18)" stroke="#A16207" strokeWidth="1.4" />
          {[48, 63, 76, 92, 108, 123, 134].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={31 + (i % 3) * 7}
              r={i % 2 === 0 ? 4.8 : 3.2}
              fill="#FDE047"
              stroke="#A16207"
              strokeWidth="1.1"
            />
          ))}
        </g>
      )}

      {type === 'epithelial' && (
        <g>
          <rect x="30" y="24" width="120" height="28" rx="12" fill="rgba(79,70,229,0.12)" stroke="#4338CA" strokeWidth="1.4" />
          {[49, 68, 88, 108, 127].map((cx, i) => (
            <g key={cx}>
              <rect
                x={cx - 7}
                y={i % 2 === 0 ? 28 : 36}
                width="14"
                height="12"
                rx="3"
                fill="#C7D2FE"
                stroke="#4338CA"
                strokeWidth="0.9"
              />
              <circle cx={cx} cy={i % 2 === 0 ? 34 : 42} r="2.8" fill="#312E81" />
            </g>
          ))}
        </g>
      )}

      {type === 'broad' && (
        <g>
          <path
            d="M24,14 L156,14 L152,62 L28,62 Z"
            fill="rgba(100,116,139,0.38)"
            stroke="#334155"
            strokeWidth="2.1"
          />
          <line x1="64" y1="14" x2="68" y2="28" stroke="#334155" strokeWidth="1.8" />
          <line x1="118" y1="62" x2="114" y2="47" stroke="#334155" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
}

/**
 * 28-Day Menstrual Cycle Estradiol (E2) Reference Curve SVG
 */
export function EstradiolCurveSVG({
  e2PgMl,
  phase,
}: {
  e2PgMl: number;
  phase: string;
}) {
  // Representative 28-day E2 envelope (pg/mL)
  const curvePts = [
    [0, 42],
    [3, 48],
    [6, 65],
    [9, 125],
    [12, 265],
    [13.5, 340],
    [15, 190],
    [17, 130],
    [21, 185],
    [24, 155],
    [27, 68],
    [28, 45],
  ];
  const w = 520;
  const h = 160;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const maxY = Math.max(400, Math.ceil((e2PgMl + 40) / 50) * 50);

  const sx = (day: number) => padL + (day / 28) * innerW;
  const sy = (val: number) => padT + innerH - (Math.min(Math.max(val, 0), maxY) / maxY) * innerH;

  const linePath = curvePts
    .map(([d, v], idx) => `${idx === 0 ? 'M' : 'L'} ${sx(d).toFixed(1)} ${sy(v).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${sx(28)} ${sy(0)} L ${sx(0)} ${sy(0)} Z`;

  const yPatient = sy(e2PgMl);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111822]">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          الگوی فیزیولوژیک استرادیول (E2) در سیکل ۲۸ روزه
        </span>
        <span className="font-mono text-slate-500 dark:text-slate-400" dir="ltr">
          pg/mL
        </span>
      </div>
      <div dir="ltr">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="نمودار استرادیول سیکل ماهانه">
          {/* Phase background bands */}
          <rect x={sx(0)} y={padT} width={sx(12) - sx(0)} height={innerH} fill="rgba(13,115,119,0.05)" />
          <rect x={sx(12)} y={padT} width={sx(16) - sx(12)} height={innerH} fill="rgba(217,119,6,0.07)" />
          <rect x={sx(16)} y={padT} width={sx(28) - sx(16)} height={innerH} fill="rgba(5,150,105,0.05)" />

          {/* Horizontal grid */}
          {[0, 100, 200, 300, 400].filter((t) => t <= maxY).map((tick) => (
            <g key={tick}>
              <line
                x1={padL}
                y1={sy(tick)}
                x2={w - padR}
                y2={sy(tick)}
                stroke="rgba(148,163,184,0.28)"
                strokeDasharray="2 3"
              />
              <text
                x={padL - 8}
                y={sy(tick) + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="#64748b"
                fontFamily="IBM Plex Mono, monospace"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Typical curve */}
          <path d={areaPath} fill="rgba(13,115,119,0.12)" />
          <path d={linePath} fill="none" stroke="#0D7377" strokeWidth="2.2" />

          {/* Patient E2 horizontal reference line */}
          {Number.isFinite(e2PgMl) && e2PgMl >= 0 && (
            <g>
              <line
                x1={padL}
                y1={yPatient}
                x2={w - padR}
                y2={yPatient}
                stroke="#E11D48"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
              <rect
                x={w - padR - 86}
                y={Math.max(padT + 2, yPatient - 18)}
                width="84"
                height="16"
                rx="4"
                fill="#E11D48"
              />
              <text
                x={w - padR - 44}
                y={Math.max(padT + 13, yPatient - 7)}
                textAnchor="middle"
                fontSize="9.5"
                fill="#ffffff"
                fontFamily="IBM Plex Mono, monospace"
              >
                {e2PgMl.toFixed(0)} pg/mL
              </text>
            </g>
          )}

          {/* Day labels */}
          <text x={sx(0)} y={h - 8} fontSize="10" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
            Day 1
          </text>
          <text x={sx(6)} y={h - 8} textAnchor="middle" fontSize="10" fill="#64748b" fontFamily="Vazirmatn, sans-serif">
            فولیکولار
          </text>
          <text x={sx(14)} y={h - 8} textAnchor="middle" fontSize="10" fill="#B45309" fontFamily="Vazirmatn, sans-serif">
            تخمک‌گذاری
          </text>
          <text x={sx(22)} y={h - 8} textAnchor="middle" fontSize="10" fill="#047857" fontFamily="Vazirmatn, sans-serif">
            لوتئال
          </text>
          <text x={sx(28)} y={h - 8} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
            28
          </text>
        </svg>
      </div>
      <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
        فاز انتخاب‌شده: <span className="font-medium text-slate-700 dark:text-slate-200">{phase}</span> · خط‌چین قرمز مقدار واردشده را نسبت به محدوده معمول چرخه نمایش می‌دهد.
      </p>
    </div>
  );
}
