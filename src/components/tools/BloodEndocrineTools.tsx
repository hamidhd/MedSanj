import React, { useState } from 'react';
import { formatNum, gDlToGL, getWhoAltitudeHbAdjustment } from '../../lib/medicalMath';
import { ClinicalSeverity, ToolProps } from '../../types/medical';
import {
  ConsoleLayout,
  FormulaCard,
  InputSectionTitle,
  InterpretationPanel,
  NumberField,
  PresetBar,
  RangeScaleSVG,
  ResultHero,
  SegmentedControl,
  SelectField,
} from '../shared/ClinicalUI';

// 10. بررسی عدد هموگلوبین (WHO 2024 / 2011)
type HbGroup =
  | 'male_adult'
  | 'female_adult'
  | 'preg_t1'
  | 'preg_t2'
  | 'preg_t3'
  | 'child_6_23m'
  | 'child_24_59m'
  | 'child_5_11'
  | 'child_12_14';

const HB_CUTOFFS: Record<
  HbGroup,
  { label: string; normal: number; mildLow: number; modLow: number; high: number }
> = {
  male_adult: { label: 'مرد بالغ (≥ ۱۵ سال)', normal: 13.0, mildLow: 11.0, modLow: 8.0, high: 17.5 },
  female_adult: { label: 'زن غیرباردار (≥ ۱۵ سال)', normal: 12.0, mildLow: 11.0, modLow: 8.0, high: 15.5 },
  preg_t1: { label: 'بارداری — سه‌ماهه اول', normal: 11.0, mildLow: 10.0, modLow: 7.0, high: 15.0 },
  preg_t2: { label: 'بارداری — سه‌ماهه دوم', normal: 10.5, mildLow: 9.5, modLow: 7.0, high: 14.5 },
  preg_t3: { label: 'بارداری — سه‌ماهه سوم', normal: 11.0, mildLow: 10.0, modLow: 7.0, high: 15.0 },
  child_6_23m: { label: 'کودک ۶ تا ۲۳ ماه', normal: 10.5, mildLow: 9.5, modLow: 7.0, high: 14.0 },
  child_24_59m: { label: 'کودک ۲۴ تا ۵۹ ماه', normal: 11.0, mildLow: 10.0, modLow: 7.0, high: 14.5 },
  child_5_11: { label: 'کودک ۵ تا ۱۱ سال', normal: 11.5, mildLow: 11.0, modLow: 8.0, high: 15.0 },
  child_12_14: { label: 'نوجوان ۱۲ تا ۱۴ سال', normal: 12.0, mildLow: 11.0, modLow: 8.0, high: 15.5 },
};

export function HemoglobinTool({ onSaveHistory }: ToolProps) {
  const [group, setGroup] = useState<HbGroup>('female_adult');
  const [hb, setHb] = useState('11.4');
  const [unit, setUnit] = useState<'g/dL' | 'g/L'>('g/dL');
  const [altitude, setAltitude] = useState('0');

  const raw = parseFloat(hb) || 0;
  const hbGDl = unit === 'g/dL' ? raw : raw / 10;
  const altM = parseFloat(altitude) || 0;
  const altAdj = getWhoAltitudeHbAdjustment(altM);
  const effectiveHb = hbGDl - altAdj;

  const ref = HB_CUTOFFS[group];

  let status = 'طبیعی (بدون کم‌خونی)';
  let severity: ClinicalSeverity = 'normal';
  if (effectiveHb < ref.modLow) {
    status = 'کم‌خونی شدید';
    severity = 'critical';
  } else if (effectiveHb < ref.mildLow) {
    status = 'کم‌خونی متوسط';
    severity = 'elevated';
  } else if (effectiveHb < ref.normal) {
    status = 'کم‌خونی خفیف';
    severity = 'warning';
  } else if (hbGDl > ref.high) {
    status = 'هموگلوبین بالا (نیازمند بررسی پلی‌سیتمی/کم‌آبی)';
    severity = 'warning';
  }

  const summary = `هموگلوبین (${ref.label}): ${formatNum(hbGDl, 1)} g/dL (${Math.round(gDlToGL(hbGDl))} g/L)${altAdj > 0 ? ` · تعدیل ارتفاع: -${altAdj} g/dL` : ''} | نتیجه: ${status}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>گروه هدف و نتیجه آزمایش</InputSectionTitle>
          <SelectField
            label="گروه سنی و وضعیت"
            value={group}
            onChange={setGroup}
            options={(Object.keys(HB_CUTOFFS) as HbGroup[]).map((k) => ({
              value: k,
              label: HB_CUTOFFS[k].label,
            }))}
          />
          <NumberField
            label="عدد هموگلوبین (Hb / Hgb)"
            value={hb}
            onChange={setHb}
            step="0.1"
            units={[
              { value: 'g/dL', label: 'g/dL' },
              { value: 'g/L', label: 'g/L' },
            ]}
            selectedUnit={unit}
            onUnitChange={(u) => {
              const next = u as 'g/dL' | 'g/L';
              if (next !== unit && raw > 0) {
                setHb(next === 'g/L' ? String(Math.round(raw * 10)) : formatNum(raw / 10, 1));
              }
              setUnit(next);
            }}
          />
          <NumberField
            label="ارتفاع محل سکونت از سطح دریا (اختیاری)"
            value={altitude}
            onChange={setAltitude}
            unit="m"
            hint="تهران ~1200 متر"
          />
          <PresetBar
            presets={[
              { label: 'زن کم‌خونی خفیف', onClick: () => { setGroup('female_adult'); setUnit('g/dL'); setHb('11.4'); setAltitude('0'); } },
              { label: 'بارداری سه‌ماهه ۲ (10.7)', onClick: () => { setGroup('preg_t2'); setUnit('g/dL'); setHb('10.7'); setAltitude('0'); } },
              { label: 'مرد نرمال (14.8)', onClick: () => { setGroup('male_adult'); setUnit('g/dL'); setHb('14.8'); setAltitude('0'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="وضعیت هموگلوبین (WHO Guideline)"
            value={formatNum(hbGDl, 1)}
            unit="g/dL"
            classification={status}
            severity={severity}
            subtitle={`آستانه حداقل طبیعی برای ${ref.label}: ≥ ${formatNum(ref.normal, 1)} g/dL${altAdj > 0 ? ` (مقدار تعدیل‌شده با ارتفاع: ${formatNum(effectiveHb, 1)} g/dL)` : ''}`}
            secondaryMetrics={[
              { label: 'معادل g/L', value: `${Math.round(gDlToGL(hbGDl))}`, unit: 'g/L' },
              { label: 'کف نرمال WHO', value: formatNum(ref.normal, 1), unit: 'g/dL' },
              { label: 'تعدیل ارتفاع', value: altAdj > 0 ? `-${altAdj}` : '0', unit: 'g/dL' },
            ]}
          />

          <RangeScaleSVG
            title={`مقیاس شدت کم‌خونی WHO (${ref.label})`}
            value={effectiveHb}
            min={5}
            max={19}
            unit="g/dL"
            zones={[
              { label: 'شدید', min: 5, max: ref.modLow, severity: 'critical' },
              { label: 'متوسط', min: ref.modLow, max: ref.mildLow, severity: 'elevated' },
              { label: 'خفیف', min: ref.mildLow, max: ref.normal, severity: 'warning' },
              { label: 'طبیعی', min: ref.normal, max: ref.high, severity: 'normal' },
              { label: 'بالا', min: ref.high, max: 19, severity: 'warning' },
            ]}
          />

          <FormulaCard
            reference="WHO Guideline on Haemoglobin Cutoffs (2024)"
            steps={[
              {
                label: 'طبقه‌بندی و تعدیل ارتفاع',
                equation: `Hb_effective = ${formatNum(hbGDl, 1)} - ${altAdj} = ${formatNum(effectiveHb, 1)} g/dL  |  Cutoff = ${formatNum(ref.normal, 1)} g/dL`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'در راهنمای به‌روزشده ۲۰۲۴ سازمان جهانی بهداشت، آستانه کم‌خونی در سه‌ماهه دوم بارداری ۱۰.۵ g/dL و در کودکان ۶ تا ۲۳ ماه ۱۰.۵ g/dL در نظر گرفته شده است.',
              'برای یافتن علت کم‌خونی، بررسی شاخص‌های گلبول قرمز (MCV، MCH)، فریتین، ویتامین B12 و فولات ضروری است.',
              'هموگلوبین بالا می‌تواند ناشی از کم‌آبی، زندگی در ارتفاعات، سیگار کشیدن، آپنه خواب یا پلی‌سیتمی باشد.',
            ]}
            actionNote={
              severity === 'critical'
                ? 'کم‌خونی شدید نیازمند ارزیابی فوری پزشکی است.'
                : 'نتیجه را همراه با MCV و فریتین با پزشک خود بررسی کنید.'
            }
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'hemoglobin',
                toolTitle: 'بررسی عدد هموگلوبین',
                primaryValue: formatNum(hbGDl, 1),
                primaryUnit: 'g/dL',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setGroup('female_adult');
              setHb('11.4');
              setAltitude('0');
            }}
          />
        </>
      }
    />
  );
}

// 11. بررسی عدد فریتین (WHO 2020)
export function FerritinTool({ onSaveHistory }: ToolProps) {
  const [group, setGroup] = useState<'adult_f' | 'adult_m' | 'pregnant_t1' | 'child_u5' | 'child_5_19'>('adult_f');
  const [ferritin, setFerritin] = useState('24');
  const [inflammation, setInflammation] = useState<'no' | 'yes'>('no');

  const val = parseFloat(ferritin) || 0;
  const isInflamed = inflammation === 'yes';

  const lowCutoff = group === 'child_u5' ? (isInflamed ? 30 : 12) : isInflamed ? 70 : 15;
  const highCutoff = group === 'adult_m' ? 200 : group === 'adult_f' ? 150 : 150;

  let status = 'ذخیره آهن کافی / طبیعی';
  let severity: ClinicalSeverity = 'normal';
  if (val < lowCutoff) {
    status = 'کمبود ذخایر آهن (Iron Depletion)';
    severity = 'elevated';
  } else if (val >= lowCutoff && val < 30 && group !== 'child_u5' && !isInflamed) {
    status = 'فریتین مرزی-پایین (مستعد کمبود آهن)';
    severity = 'warning';
  } else if (val > highCutoff * 1.5 && (group === 'adult_m' || group === 'adult_f')) {
    status = 'فریتین بالا (خطر اضافه بار آهن یا التهاب)';
    severity = 'critical';
  } else if (val > highCutoff) {
    status = 'بالاتر از آستانه معمول WHO';
    severity = 'warning';
  }

  const summary = `فریتین: ${formatNum(val, 1)} µg/L (آستانه کمبود WHO: <${lowCutoff}${isInflamed ? ' با لحاظ التهاب' : ''}) | نتیجه: ${status}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>مشخصات بیمار و وضعیت التهاب</InputSectionTitle>
          <SelectField
            label="گروه هدف"
            value={group}
            onChange={setGroup}
            options={[
              { value: 'adult_f', label: 'زن بالغ' },
              { value: 'adult_m', label: 'مرد بالغ' },
              { value: 'pregnant_t1', label: 'بارداری (سه‌ماهه اول)' },
              { value: 'child_5_19', label: 'کودک و نوجوان (۵ تا ۱۹ سال)' },
              { value: 'child_u5', label: 'کودک زیر ۵ سال' },
            ]}
          />
          <NumberField label="عدد فریتین (Ferritin)" value={ferritin} onChange={setFerritin} unit="µg/L (ng/mL)" />
          <SegmentedControl
            label="وجود التهاب یا عفونت فعال (CRP یا AGP بالا)"
            columns={2}
            value={inflammation}
            onChange={setInflammation}
            options={[
              { value: 'no', label: 'خیر / نرمال' },
              { value: 'yes', label: 'بله / التهاب فعال' },
            ]}
          />
          <PresetBar
            presets={[
              { label: 'کمبود آهن (11)', onClick: () => { setGroup('adult_f'); setInflammation('no'); setFerritin('11'); } },
              { label: 'مرزی (22)', onClick: () => { setGroup('adult_f'); setInflammation('no'); setFerritin('22'); } },
              { label: 'التهاب فعال (55)', onClick: () => { setGroup('adult_f'); setInflammation('yes'); setFerritin('55'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="ارزیابی ذخایر آهن بدن (فریتین)"
            value={formatNum(val, 1)}
            unit="µg/L"
            classification={status}
            severity={severity}
            subtitle={`آستانه کمبود آهن طبق راهنمای ۲۰۲۰ سازمان جهانی بهداشت${isInflamed ? ' (تعدیل‌شده برای التهاب)' : ''}: زیر ${lowCutoff} µg/L`}
            secondaryMetrics={[
              { label: 'کف کمبود WHO', value: `< ${lowCutoff}`, unit: 'µg/L' },
              { label: 'سقف مرجع', value: `> ${highCutoff}`, unit: 'µg/L' },
              { label: 'وضعیت CRP/التهاب', value: isInflamed ? 'مثبت' : 'منفی' },
            ]}
          />

          <RangeScaleSVG
            title="مقیاس فریتین سرم (WHO 2020)"
            value={val}
            min={0}
            max={Math.max(300, Math.ceil((val + 40) / 50) * 50)}
            unit="µg/L"
            zones={[
              { label: `کمبود (<${lowCutoff})`, min: 0, max: lowCutoff, severity: 'elevated' },
              { label: 'مرزی', min: lowCutoff, max: Math.max(lowCutoff + 15, 30), severity: 'warning' },
              { label: 'طبیعی', min: Math.max(lowCutoff + 15, 30), max: highCutoff, severity: 'normal' },
              { label: `بالا (>${highCutoff})`, min: highCutoff, max: Math.max(300, Math.ceil((val + 40) / 50) * 50), severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="WHO Guideline on Use of Ferritin Concentrations (2020)"
            steps={[
              {
                label: 'آستانه‌های رسمی WHO 2020',
                equation: `Under 5y: <12 (inflamed <30) | ≥5y & Adults: <15 (inflamed <70) | High risk: M >200, F >150 µg/L`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'فریتین یک پروتئین فاز حاد است؛ یعنی در عفونت، بیماری‌های التهابی، چاقی یا بیماری کبدی ممکن است حتی در حضور کمبود واقعی آهن، به‌طور کاذب بالا نشان داده شود.',
              'در زنان علامت‌دار (خستگی، ریزش مو، سندرم پای بی‌قرار)، بسیاری از پزشکان فریتین زیر ۳۰ تا ۵۰ µg/L را از نظر بالینی مستعد کمبود آهن می‌دانند.',
              'فریتین بسیار بالا نیازمند افتراق بین التهاب/کبد چرب، مصرف مکمل بیش‌ازحد و هموکروماتوز (با بررسی اشباع ترانسفرین TSAT) است.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'ferritin',
                toolTitle: 'بررسی عدد فریتین',
                primaryValue: formatNum(val, 1),
                primaryUnit: 'µg/L',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setFerritin('24');
              setInflammation('no');
            }}
          />
        </>
      }
    />
  );
}

// 12. بررسی عدد پتاسیم خون (UKKA 2026 & NHS)
export function PotassiumTool({ onSaveHistory }: ToolProps) {
  const [k, setK] = useState('4.4');
  const [dialysis, setDialysis] = useState<'no' | 'yes'>('no');

  const val = parseFloat(k) || 0;

  let status = 'طبیعی (3.5–5.0 mmol/L)';
  let severity: ClinicalSeverity = 'normal';
  let desc = 'سطح پتاسیم در محدوده ایمن و طبیعی قرار دارد.';
  let urgent = false;

  if (val < 2.5) {
    status = 'هایپوکالمی شدید (< 2.5)';
    severity = 'critical';
    desc = 'خطر بالای آریتمی قلبی و ضعف عضلانی؛ نیازمند ارزیابی و درمان اورژانسی.';
    urgent = true;
  } else if (val < 3.0) {
    status = 'هایپوکالمی متوسط (2.5–2.9)';
    severity = 'elevated';
    desc = 'نیازمند اصلاح سریع تحت نظر پزشک، بررسی نوار قلب و ارزیابی علت دفع (گوارشی/کلیوی/دارویی).';
  } else if (val < 3.5) {
    status = 'هایپوکالمی خفیف (3.0–3.4)';
    severity = 'warning';
    desc = 'معمولاً با اصلاح رژیم یا مکمل خوراکی و بررسی داروهایی مثل دیورتیک‌ها مدیریت می‌شود.';
  } else if (val <= 5.0) {
    status = 'طبیعی (3.5–5.0)';
    severity = 'normal';
  } else if (val < 5.5) {
    status = 'کمی بالا / مرزی (5.1–5.4)';
    severity = 'info';
    desc = 'پایش مجدد آزمایش، بررسی همولیز نمونه و مرور داروها (ACEi/ARB، اسپیرونولاکتون، NSAID).';
  } else if (val < 6.0) {
    status = 'هایپرکالمی خفیف (5.5–5.9)';
    severity = 'warning';
    desc = 'تکرار سریع آزمایش برای رد کاذب‌بودن (همولیز)، بررسی نوار قلب و اصلاح دارو/رژیم.';
  } else if (val < 6.5) {
    status = 'هایپرکالمی متوسط (6.0–6.4)';
    severity = 'elevated';
    desc = 'نیازمند ارزیابی فوری پزشکی و انجام نوار قلب (ECG) ۱۲ لیدی در همان روز.';
    urgent = true;
  } else {
    status = 'هایپرکالمی شدید (≥ 6.5)';
    severity = 'critical';
    desc = 'اورژانس پزشکی با خطر ایست قلبی؛ مراجعه فوری به اورژانس ضروری است.';
    urgent = true;
  }

  const summary = `پتاسیم خون (K⁺): ${formatNum(val, 2)} mmol/L (mEq/L) | طبقه‌بندی UKKA/NHS: ${status}${dialysis === 'yes' ? ' | بیمار دیالیزی' : ''}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>اندازه‌گیری پتاسیم سرم</InputSectionTitle>
          <NumberField
            label="مقدار پتاسیم خون (K⁺)"
            value={k}
            onChange={setK}
            unit="mmol/L (mEq/L)"
            step="0.1"
          />
          <SegmentedControl
            label="شرایط دیالیز / نارسایی پیشرفته کلیه"
            columns={2}
            value={dialysis}
            onChange={setDialysis}
            options={[
              { value: 'no', label: 'عادی / غیردیالیزی' },
              { value: 'yes', label: 'بیمار دیالیزی' },
            ]}
          />
          <PresetBar
            presets={[
              { label: 'کاهش خفیف (3.2)', onClick: () => setK('3.2') },
              { label: 'نرمال (4.4)', onClick: () => setK('4.4') },
              { label: 'افزایش متوسط (6.1)', onClick: () => setK('6.1') },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="طبقه‌بندی پتاسیم خون (K⁺)"
            value={formatNum(val, 1)}
            unit="mmol/L"
            classification={status}
            severity={severity}
            subtitle={desc}
          />

          <RangeScaleSVG
            title="مقیاس شدت هایپوکالمی و هایپرکالمی (UKKA / NHS)"
            value={val}
            min={2.0}
            max={7.5}
            unit="mmol/L"
            zones={[
              { label: 'شدید (<2.5)', min: 2.0, max: 2.5, severity: 'critical' },
              { label: 'متوسط', min: 2.5, max: 3.0, severity: 'elevated' },
              { label: 'خفیف', min: 3.0, max: 3.5, severity: 'warning' },
              { label: 'طبیعی', min: 3.5, max: 5.0, severity: 'normal' },
              { label: 'مرزی', min: 5.0, max: 5.5, severity: 'info' },
              { label: 'خفیف', min: 5.5, max: 6.0, severity: 'warning' },
              { label: 'متوسط', min: 6.0, max: 6.5, severity: 'elevated' },
              { label: 'شدید (≥6.5)', min: 6.5, max: 7.5, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="UK Kidney Association (UKKA 2026) & NHS Guidelines"
            steps={[
              {
                label: 'حدود استاندارد بالینی',
                equation: `Hypokalemia: <2.5 severe | 2.5–2.9 mod | 3.0–3.4 mild || Hyperkalemia: 5.5–5.9 mild | 6.0–6.4 mod | ≥6.5 severe`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'شایع‌ترین علت پتاسیم بالای کاذب (Pseudohyperkalemia) همولیز نمونه هنگام خون‌گیری، بستن طولانی تورنیکت یا تأخیر در ارسال لوله آزمایش است.',
              ...(dialysis === 'yes'
                ? ['در بیماران دیالیزی، پتاسیم پیش از دیالیز ممکن است کمی بالاتر باشد اما مقادیر ≥ 6.0 mmol/L همچنان نیازمند تماس سریع با بخش دیالیز و بررسی ECG است.']
                : []),
              'در صورت بروز تپش قلب، درد قفسه سینه، سرگیجه یا ضعف شدید عضلانی، بدون معطلی به اورژانس مراجعه کنید.',
            ]}
            actionNote={
              urgent
                ? 'هشدار فوری: این مقدار در محدوده پرخطر قلبی قرار دارد؛ ارزیابی اورژانسی و انجام نوار قلب (ECG) ضروری است.'
                : 'نتیجه را همراه با لیست داروهای مصرفی و عملکرد کلیه (eGFR) با پزشک بررسی کنید.'
            }
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'potassium',
                toolTitle: 'بررسی عدد پتاسیم خون',
                primaryValue: formatNum(val, 1),
                primaryUnit: 'mmol/L',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setK('4.4');
              setDialysis('no');
            }}
          />
        </>
      }
    />
  );
}

// 13. بررسی عدد TSH و تیروئید (MedlinePlus & ATA)
export function ThyroidTshTool({ onSaveHistory }: ToolProps) {
  const [preg, setPreg] = useState<'no' | 't1' | 't2' | 't3'>('no');
  const [tsh, setTsh] = useState('5.8');
  const [ft4, setFt4] = useState('1.1');
  const [ft3, setFt3] = useState('');
  const [tshLow, setTshLow] = useState('0.4');
  const [tshHigh, setTshHigh] = useState('4.0');

  const tshN = parseFloat(tsh) || 0;
  const ft4N = parseFloat(ft4);
  const ft3N = parseFloat(ft3);
  const lowRef = preg === 't1' ? 0.1 : preg === 't2' ? 0.2 : preg === 't3' ? 0.3 : parseFloat(tshLow) || 0.4;
  const highRef = preg === 't1' ? 2.5 : preg === 't2' ? 3.0 : preg === 't3' ? 3.0 : parseFloat(tshHigh) || 4.0;

  // Typical Free T4: 0.8 - 1.8 ng/dL, Free T3: 2.3 - 4.2 pg/mL
  const hasFt4 = Number.isFinite(ft4N) && ft4N > 0;
  const hasFt3 = Number.isFinite(ft3N) && ft3N > 0;
  const tshState = tshN < lowRef ? 'low' : tshN > highRef ? 'high' : 'normal';
  const ft4State = !hasFt4 ? 'na' : ft4N < 0.8 ? 'low' : ft4N > 1.8 ? 'high' : 'normal';
  const ft3State = !hasFt3 ? 'na' : ft3N < 2.3 ? 'low' : ft3N > 4.2 ? 'high' : 'normal';

  let pattern = 'الگوی طبیعی (Euthyroid)';
  let severity: ClinicalSeverity = 'normal';
  let desc = 'محور تیروئید در محدوده طبیعی قرار دارد.';

  if (tshState === 'high' && ft4State === 'low') {
    pattern = 'کم‌کاری آشکار تیروئید (Overt Hypothyroidism)';
    severity = 'elevated';
    desc = 'افزایش TSH همراه با کاهش T4 آزاد؛ الگوی کلاسیک کم‌کاری تیروئید (اغلب ناشی از هاشیموتو).';
  } else if (tshState === 'high' && (ft4State === 'normal' || ft4State === 'na')) {
    pattern = 'کم‌کاری تحت‌بالینی (Subclinical Hypothyroidism)';
    severity = tshN >= 10 ? 'elevated' : 'warning';
    desc = 'TSH بالاتر از سقف طبیعی در حالی که T4 آزاد نرمال است (در بارداری و TSH ≥ 10 بررسی درمان جدی‌تر است).';
  } else if (tshState === 'low' && (ft4State === 'high' || ft3State === 'high')) {
    pattern = ft4State === 'normal' && ft3State === 'high' ? 'پرکاری تیروئید نوع T3 (T3 Toxicosis)' : 'پرکاری آشکار تیروئید (Overt Hyperthyroidism)';
    severity = 'elevated';
    desc = 'کاهش TSH همراه با افزایش هورمون‌های آزاد تیروئید (گریوز، ندول سمی یا تیروئیدیت).';
  } else if (tshState === 'low' && (ft4State === 'normal' || ft4State === 'na')) {
    pattern = 'پرکاری تحت‌بالینی (Subclinical Hyperthyroidism)';
    severity = tshN < 0.1 ? 'elevated' : 'warning';
    desc = 'TSH سرکوب‌شده با T4 آزاد نرمال؛ ارزیابی قلبی و تراکم استخوان در موارد پایدار توصیه می‌شود.';
  } else if ((tshState === 'low' || tshState === 'normal') && ft4State === 'low') {
    pattern = 'الگوی مشکوک به کم‌کاری مرکزی یا بیماری غیرتیروئیدی';
    severity = 'warning';
    desc = 'کاهش Free T4 بدون افزایش متناسب TSH؛ نیازمند بررسی دقیق هیپوفیز/هیپوتالاموس یا تداخل بیماری حاد.';
  } else if ((tshState === 'high' || tshState === 'normal') && ft4State === 'high') {
    pattern = 'الگوی نادر (مقاومت به هورمون / آدنوم ترشح‌کننده TSH / تداخل آزمایش)';
    severity = 'warning';
    desc = 'تکرار آزمایش با روش دیگر، بررسی مصرف بیوتین یا لووتیروکسین و مشاوره غدد توصیه می‌شود.';
  }

  const summary = `TSH: ${tshN} mIU/L${hasFt4 ? ` | Free T4: ${ft4N} ng/dL` : ''}${hasFt3 ? ` | Free T3: ${ft3N} pg/mL` : ''} | الگو: ${pattern}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>وضعیت بارداری و هورمون‌های تیروئید</InputSectionTitle>
          <SegmentedControl
            label="وضعیت بارداری"
            columns={4}
            value={preg}
            onChange={setPreg}
            options={[
              { value: 'no', label: 'غیرباردار' },
              { value: 't1', label: 'سه‌ماهه ۱' },
              { value: 't2', label: 'سه‌ماهه ۲' },
              { value: 't3', label: 'سه‌ماهه ۳' },
            ]}
          />
          <NumberField label="TSH" value={tsh} onChange={setTsh} unit="mIU/L" step="0.01" />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <NumberField label="Free T4 (اختیاری)" value={ft4} onChange={setFt4} unit="ng/dL" step="0.01" placeholder="0.8–1.8" />
            <NumberField label="Free T3 (اختیاری)" value={ft3} onChange={setFt3} unit="pg/mL" step="0.1" placeholder="2.3–4.2" />
          </div>
          {preg === 'no' && (
            <div className="grid grid-cols-2 gap-3.5">
              <NumberField label="کف نرمال TSH" value={tshLow} onChange={setTshLow} unit="mIU/L" step="0.05" />
              <NumberField label="سقف نرمال TSH" value={tshHigh} onChange={setTshHigh} unit="mIU/L" step="0.1" />
            </div>
          )}
          <PresetBar
            presets={[
              { label: 'کم‌کاری تحت‌بالینی', onClick: () => { setPreg('no'); setTsh('6.2'); setFt4('1.1'); setFt3(''); } },
              { label: 'پرکاری آشکار', onClick: () => { setPreg('no'); setTsh('0.03'); setFt4('2.9'); setFt3('6.1'); } },
              { label: 'نرمال', onClick: () => { setPreg('no'); setTsh('1.9'); setFt4('1.2'); setFt3(''); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="الگوی عملکرد محور تیروئید"
            value={formatNum(tshN, 2)}
            unit="mIU/L"
            classification={pattern}
            severity={severity}
            subtitle={desc}
            secondaryMetrics={[
              { label: 'بازه TSH ملاک', value: `${lowRef}–${highRef}` },
              { label: 'Free T4', value: hasFt4 ? formatNum(ft4N, 2) : '—', unit: hasFt4 ? 'ng/dL' : '' },
              { label: 'Free T3', value: hasFt3 ? formatNum(ft3N, 1) : '—', unit: hasFt3 ? 'pg/mL' : '' },
            ]}
          />

          <RangeScaleSVG
            title="موقعیت TSH نسبت به بازه هدف"
            value={tshN}
            min={0}
            max={Math.max(12, Math.ceil(tshN + 2))}
            unit="mIU/L"
            zones={[
              { label: `پایین (<${lowRef})`, min: 0, max: lowRef, severity: 'warning' },
              { label: `طبیعی (${lowRef}–${highRef})`, min: lowRef, max: highRef, severity: 'normal' },
              { label: 'افزایش خفیف', min: highRef, max: 10, severity: 'warning' },
              { label: 'بالا (≥10)', min: 10, max: Math.max(12, Math.ceil(tshN + 2)), severity: 'elevated' },
            ]}
          />

          <FormulaCard
            reference="MedlinePlus Thyroid Function Matrix & ATA Guidance"
            steps={[
              {
                label: 'الگوی هم‌زمان TSH و Free T4',
                equation: `TSH: ${tshState.toUpperCase()} (${lowRef}–${highRef}) | Free T4: ${ft4State.toUpperCase()} (0.8–1.8) | Free T3: ${ft3State.toUpperCase()}`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'مصرف مکمل‌های حاوی بیوتین (ویتامین B7) می‌تواند تا چند روز نتیجه آزمایش TSH و Free T4 را به‌طور کاذب شبیه پرکاری تیروئید نشان دهد.',
              'در کم‌کاری تحت‌بالینی (TSH بین ۴.۵ تا ۱۰)، بررسی آنتی‌بادی Anti-TPO و تکرار آزمایش پس از ۶ تا ۱۲ هفته اغلب به تصمیم‌گیری کمک می‌کند.',
              'در دوران بارداری، بازه‌های سه‌ماهه باید حتماً با کیت اختصاصی آزمایشگاه و نظر متخصص غدد/زنان تفسیر شوند.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'thyroid-tsh',
                toolTitle: 'بررسی عدد TSH و تیروئید',
                primaryValue: formatNum(tshN, 2),
                primaryUnit: 'mIU/L',
                classification: pattern,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setPreg('no');
              setTsh('5.8');
              setFt4('1.1');
              setFt3('');
            }}
          />
        </>
      }
    />
  );
}
