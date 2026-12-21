export type ToolCategory =
  | 'renal'
  | 'liver-metabolic'
  | 'blood-endocrine'
  | 'gynecology'
  | 'longevity-mental';

export type ToolId =
  | 'creatinine-clearance'
  | 'serum-creatinine'
  | 'biological-age'
  | 'fib-4'
  | 'ast-alt'
  | 'bmi'
  | 'bmr-tdee'
  | 'ideal-weight'
  | 'daily-water'
  | 'hemoglobin'
  | 'ferritin'
  | 'potassium'
  | 'thyroid-tsh'
  | 'hpv-pap'
  | 'colposcopy-biopsy'
  | 'pcos-ultrasound'
  | 'estradiol-e2'
  | 'urinalysis-cast'
  | 'pregnancy-renal'
  | 'social-anxiety';

export type ClinicalSeverity = 'normal' | 'info' | 'warning' | 'elevated' | 'critical';

export interface ToolMeta {
  id: ToolId;
  title: string;
  shortTitle: string;
  category: ToolCategory;
  categoryLabel: string;
  formulaName: string;
  sourceRef: string;
  summary: string;
  inputsHint: string;
}

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ScaleZone {
  label: string;
  min: number;
  max: number;
  severity: ClinicalSeverity;
}

export interface FormulaStep {
  label: string;
  equation: string;
  detail?: string;
}

export interface HistoryEntry {
  id: string;
  toolId: ToolId;
  toolTitle: string;
  timestamp: string;
  primaryValue: string;
  primaryUnit?: string;
  classification: string;
  severity: ClinicalSeverity;
  summaryText: string;
}

export interface ToolProps {
  onSaveHistory: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
}
