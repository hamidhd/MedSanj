/**
 * Validated mathematical equations and clinical guidelines for MedSanj.
 * All unit conversions and coefficients match published peer-reviewed references.
 */

export type Sex = 'male' | 'female';

// ---------- Unit Conversion Helpers ----------
export const umolToMgDlCreatinine = (umol: number) => umol / 88.42;
export const mgDlToUmolCreatinine = (mgDl: number) => mgDl * 88.42;
export const mgDlToMmolGlucose = (mgDl: number) => mgDl / 18.0182;
export const mmolToMgDlGlucose = (mmol: number) => mmol * 18.0182;
export const bunToUreaMgDl = (bun: number) => bun * 2.1428;
export const ureaMgDlToBun = (urea: number) => urea / 2.1428;
export const ureaMmolToBunMgDl = (mmol: number) => mmol * 2.801;
export const e2PgMlToPmolL = (pg: number) => pg * 3.6713;
export const e2PmolLToPgMl = (pmol: number) => pmol / 3.6713;
export const gDlToGL = (gDl: number) => gDl * 10;

export function formatNum(n: number, decimals = 1): string {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(decimals);
}

// ---------- 1. CKD-EPI 2021 (Race-free) ----------
export function calcCkdEpi2021(scrMgDl: number, age: number, sex: Sex): number {
  if (scrMgDl <= 0 || age <= 0) return 0;
  const kappa = sex === 'female' ? 0.7 : 0.9;
  const alpha = sex === 'female' ? -0.241 : -0.302;
  const sexFactor = sex === 'female' ? 1.012 : 1.0;
  const ratio = scrMgDl / kappa;
  const minPart = Math.pow(Math.min(ratio, 1), alpha);
  const maxPart = Math.pow(Math.max(ratio, 1), -1.2);
  const agePart = Math.pow(0.9938, age);
  return 142 * minPart * maxPart * agePart * sexFactor;
}

export function getCkdStage(egfr: number): {
  stage: string;
  label: string;
  description: string;
  severity: 'normal' | 'info' | 'warning' | 'elevated' | 'critical';
} {
  if (egfr >= 90) {
    return {
      stage: 'G1',
      label: 'طبیعی یا بالا (G1)',
      description: 'عملکرد فیلتراسیون کلیه در محدوده طبیعی است (در نبود آلبومینوری یا آسیب ساختاری).',
      severity: 'normal',
    };
  }
  if (egfr >= 60) {
    return {
      stage: 'G2',
      label: 'کاهش خفیف (G2)',
      description: 'کاهش خفیف eGFR؛ در افراد بدون شواهد آسیب کلیوی (پروتئینوری/تصویربرداری غیرطبیعی) معمولاً بالینی محسوب نمی‌شود.',
      severity: 'info',
    };
  }
  if (egfr >= 45) {
    return {
      stage: 'G3a',
      label: 'کاهش خفیف تا متوسط (G3a)',
      description: 'پایش دوره‌ای، کنترل فشار خون و قند خون، بررسی نسبت آلبومین به کراتینین ادرار (uACR) و تنظیم دوز داروها توصیه می‌شود.',
      severity: 'warning',
    };
  }
  if (egfr >= 30) {
    return {
      stage: 'G3b',
      label: 'کاهش متوسط تا شدید (G3b)',
      description: 'نیازمند پیگیری منظم پزشکی، ارزیابی عوارض کلیوی (کم‌خونی، الکترولیت‌ها، استخوان) و اجتناب از داروهای نفروتوکسیک (مثل NSAID).',
      severity: 'elevated',
    };
  }
  if (egfr >= 15) {
    return {
      stage: 'G4',
      label: 'کاهش شدید (G4)',
      description: 'ارجاع به فوق‌تخصص نفرولوژی و برنامه‌ریزی پیشگیرانه برای مراقبت‌های پیشرفته کلیوی ضروری است.',
      severity: 'critical',
    };
  }
  return {
    stage: 'G5',
    label: 'نارسایی کلیه (G5)',
    description: 'نارسایی پیشرفته کلیوی؛ ارزیابی فوری توسط تیم نفرولوژی برای مدیریت درمان جایگزین کلیه لازم است.',
    severity: 'critical',
  };
}

// ---------- Cockcroft-Gault (1976) ----------
export function calcCockcroftGault(
  scrMgDl: number,
  age: number,
  weightKg: number,
  sex: Sex
): number {
  if (scrMgDl <= 0 || age <= 0 || weightKg <= 0) return 0;
  const base = ((140 - age) * weightKg) / (72 * scrMgDl);
  return sex === 'female' ? base * 0.85 : base;
}

// ---------- Mosteller BSA ----------
export function calcMostellerBSA(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  return Math.sqrt((weightKg * heightCm) / 3600);
}

// ---------- 24-Hour Urine Creatinine Clearance ----------
export function calc24hUrineCrCl(
  urineCrMgDl: number,
  urineVolumeMl: number,
  serumCrMgDl: number,
  durationHours = 24
): number {
  if (urineCrMgDl <= 0 || urineVolumeMl <= 0 || serumCrMgDl <= 0 || durationHours <= 0) {
    return 0;
  }
  return (urineCrMgDl * urineVolumeMl) / (serumCrMgDl * durationHours * 60);
}

// ---------- 3a. PhenoAge (Levine et al., 2018; BioAge corrigendum constant 0.090165) ----------
export interface PhenoAgeInput {
  age: number;
  albuminGL: number; // g/L
  creatinineUmol: number; // µmol/L
  glucoseMmol: number; // mmol/L
  crpMgDl: number; // mg/dL (must be > 0)
  lymphPct: number; // %
  mcvFl: number; // fL
  rdwPct: number; // %
  alpUL: number; // U/L
  wbc1000: number; // 1000 cells/µL (same as ×10⁹/L)
}

export function calcPhenoAge(input: PhenoAgeInput): {
  phenoAge: number;
  deltaYears: number;
  xb: number;
  mortalityScore10y: number;
} {
  const safeCrp = Math.max(input.crpMgDl, 0.005);
  const xb =
    -19.9067 -
    0.0336 * input.albuminGL +
    0.0095 * input.creatinineUmol +
    0.1953 * input.glucoseMmol +
    0.0954 * Math.log(safeCrp) -
    0.012 * input.lymphPct +
    0.0268 * input.mcvFl +
    0.3306 * input.rdwPct +
    0.00188 * input.alpUL +
    0.0554 * input.wbc1000 +
    0.0804 * input.age;

  const gamma = 0.0076927;
  const term = (Math.exp(120 * gamma) - 1) / gamma; // ~197.218
  const mortalityScore10y = 1 - Math.exp(-Math.exp(xb) * term);
  const clampedM = Math.min(Math.max(mortalityScore10y, 1e-10), 0.9999999);
  const phenoAge = 141.50225 + Math.log(-0.00553 * Math.log(1 - clampedM)) / 0.090165;

  return {
    phenoAge,
    deltaYears: phenoAge - input.age,
    xb,
    mortalityScore10y: clampedM * 100,
  };
}

// ---------- 3b. Framingham BMI-Based CVD Risk & Heart Age (D'Agostino et al., 2008) ----------
export interface FraminghamInput {
  age: number;
  sex: Sex;
  bmi: number;
  sbp: number;
  treatedBp: boolean;
  smoker: boolean;
  diabetes: boolean;
}

export function calcFraminghamHeartAge(input: FraminghamInput): {
  risk10yPct: number;
  heartAge: number;
  deltaYears: number;
  linearSum: number;
} {
  const lnAge = Math.log(Math.max(input.age, 18));
  const lnBmi = Math.log(Math.max(input.bmi, 12));
  const lnSbp = Math.log(Math.max(input.sbp, 70));

  if (input.sex === 'male') {
    const bAge = 3.11296;
    const bBmi = 0.79277;
    const bSbp = input.treatedBp ? 1.92672 : 1.85508;
    const bSmoke = 0.70953;
    const bDm = 0.5316;
    const sum =
      bAge * lnAge +
      bBmi * lnBmi +
      bSbp * lnSbp +
      (input.smoker ? bSmoke : 0) +
      (input.diabetes ? bDm : 0);
    const risk = 1 - Math.pow(0.88431, Math.exp(sum - 23.9388));
    // Reference ideal profile: BMI 22.5, SBP 125 untreated, non-smoker, non-diabetic
    const refNonAge = 0.79277 * Math.log(22.5) + 1.85508 * Math.log(125);
    const heartAge = Math.exp((sum - refNonAge) / bAge);
    return {
      risk10yPct: Math.min(Math.max(risk * 100, 0.1), 99),
      heartAge,
      deltaYears: heartAge - input.age,
      linearSum: sum,
    };
  } else {
    const bAge = 2.72107;
    const bBmi = 0.51125;
    const bSbp = input.treatedBp ? 2.88267 : 2.81291;
    const bSmoke = 0.61868;
    const bDm = 0.77763;
    const sum =
      bAge * lnAge +
      bBmi * lnBmi +
      bSbp * lnSbp +
      (input.smoker ? bSmoke : 0) +
      (input.diabetes ? bDm : 0);
    const risk = 1 - Math.pow(0.94833, Math.exp(sum - 26.0145));
    const refNonAge = 0.51125 * Math.log(22.5) + 2.81291 * Math.log(125);
    const heartAge = Math.exp((sum - refNonAge) / bAge);
    return {
      risk10yPct: Math.min(Math.max(risk * 100, 0.1), 99),
      heartAge,
      deltaYears: heartAge - input.age,
      linearSum: sum,
    };
  }
}

// ---------- 4. FIB-4 Score ----------
export function calcFib4(age: number, ast: number, alt: number, platelets10e9: number): number {
  if (age <= 0 || ast <= 0 || alt <= 0 || platelets10e9 <= 0) return 0;
  return (age * ast) / (platelets10e9 * Math.sqrt(alt));
}

// ---------- 6. BMI & Ponderal ----------
export function calcBMI(weightKg: number, heightCm: number): {
  bmi: number;
  ponderal: number;
  bsa: number;
  minHealthyWeight: number;
  maxHealthyWeight: number;
} {
  const hM = heightCm / 100;
  if (weightKg <= 0 || hM <= 0) {
    return { bmi: 0, ponderal: 0, bsa: 0, minHealthyWeight: 0, maxHealthyWeight: 0 };
  }
  return {
    bmi: weightKg / (hM * hM),
    ponderal: weightKg / (hM * hM * hM),
    bsa: calcMostellerBSA(weightKg, heightCm),
    minHealthyWeight: 18.5 * hM * hM,
    maxHealthyWeight: 24.9 * hM * hM,
  };
}

// ---------- 7. BMR & TDEE ----------
export function calcMifflinStJeor(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calcRevisedHarrisBenedict(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex
): number {
  if (sex === 'male') {
    return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
  }
  return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age;
}

// ---------- 8. Ideal Body Weight (4 validated formulas) ----------
export function calcIdealBodyWeight(heightCm: number, sex: Sex) {
  const inchesOver5Ft = Math.max(0, heightCm / 2.54 - 60);
  const hM = heightCm / 100;
  if (sex === 'male') {
    return {
      devine: 50.0 + 2.3 * inchesOver5Ft,
      robinson: 52.0 + 1.9 * inchesOver5Ft,
      miller: 56.2 + 1.41 * inchesOver5Ft,
      hamwi: 48.0 + 2.7 * inchesOver5Ft,
      bmiLow: 18.5 * hM * hM,
      bmiHigh: 24.9 * hM * hM,
    };
  }
  return {
    devine: 45.5 + 2.3 * inchesOver5Ft,
    robinson: 49.0 + 1.7 * inchesOver5Ft,
    miller: 53.1 + 1.36 * inchesOver5Ft,
    hamwi: 45.5 + 2.2 * inchesOver5Ft,
    bmiLow: 18.5 * hM * hM,
    bmiHigh: 24.9 * hM * hM,
  };
}

// ---------- 10. WHO Hemoglobin Altitude Adjustment (g/dL) ----------
export function getWhoAltitudeHbAdjustment(altitudeMeters: number): number {
  if (altitudeMeters < 1000) return 0;
  if (altitudeMeters < 1500) return 0.2;
  if (altitudeMeters < 2000) return 0.5;
  if (altitudeMeters < 2500) return 0.8;
  if (altitudeMeters < 3000) return 1.3;
  if (altitudeMeters < 3500) return 1.9;
  if (altitudeMeters < 4000) return 2.7;
  if (altitudeMeters < 4500) return 3.5;
  return 4.5;
}

// ---------- 16. Ovarian Ellipsoid Volume (PCOS 2023) ----------
export function calcOvarianVolumeMl(lCm: number, wCm: number, hCm: number): number {
  if (lCm <= 0 || wCm <= 0 || hCm <= 0) return 0;
  return 0.523 * lCm * wCm * hCm;
}
