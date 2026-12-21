import React, { useState } from 'react';
import {
  bunToUreaMgDl,
  calc24hUrineCrCl,
  calcCkdEpi2021,
  calcCockcroftGault,
  calcMostellerBSA,
  formatNum,
  getCkdStage,
  mgDlToUmolCreatinine,
  Sex,
  umolToMgDlCreatinine,
  ureaMgDlToBun,
  ureaMmolToBunMgDl,
} from '../../lib/medicalMath';
import { ClinicalSeverity, ToolProps } from '../../types/medical';
import {
  CastIllustrationSVG,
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

// 1. محاسبه کلیرانس کراتینین و eGFR
export function CreatinineClearanceTool({ onSaveHistory }: ToolProps) {
  const [method, setMethod] = useState<'serum' | 'urine24'>('serum');
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('48');
  const [weight, setWeight] = useState('76');
  const [height, setHeight] = useState('174');
  const [scr, setScr] = useState('1.15');
  const [scrUnit, setScrUnit] = useState<'mg/dL' | 'µmol/L'>('mg/dL');

  // 24h urine fields
  const [uCr, setUCr] = useState('95');
  const [uVol, setUVol] = useState('1600');
  const [durationH, setDurationH] = useState('24');

  const ageN = parseFloat(age) || 0;
  const weightN = parseFloat(weight) || 0;
  const heightN = parseFloat(height) || 0;
  const rawScr = parseFloat(scr) || 0;
  const scrMgDl = scrUnit === 'mg/dL' ? rawScr : umolToMgDlCreatinine(rawScr);

  const egfr = calcCkdEpi2021(scrMgDl, ageN, sex);
  const cg = calcCockcroftGault(scrMgDl, ageN, weightN, sex);
  const bsa = calcMostellerBSA(weightN, heightN);
  const cgBsa = bsa > 0 ? cg * (1.73 / bsa) : 0;

  const uCrN = parseFloat(uCr) || 0;
  const uVolN = parseFloat(uVol) || 0;
  const durN = parseFloat(durationH) || 24;
  const urineCrCl = calc24hUrineCrCl(uCrN, uVolN, scrMgDl, durN);
  const urineCrClBsa = bsa > 0 ? urineCrCl * (1.73 / bsa) : 0;

  const primaryValue = method === 'serum' ? egfr : urineCrCl;
  const stage = getCkdStage(primaryValue);

  const kappa = sex === 'female' ? 0.7 : 0.9;
  const alpha = sex === 'female' ? -0.241 : -0.302;
  const sexFactor = sex === 'female' ? 1.012 : 1.0;

  const summary =
    method === 'serum'
      ? `eGFR (CKD-EPI 2021): ${formatNum(egfr, 1)} mL/min/1.73m² | Cockcroft-Gault CrCl: ${formatNum(cg, 1)} mL/min | مرحله: ${stage.label} | کراتینین: ${formatNum(scrMgDl, 2)} mg/dL، سن: ${ageN}، وزن: ${weightN} kg`
      : `کلیرانس کراتینین ادرار ۲۴ ساعته: ${formatNum(urineCrCl, 1)} mL/min${urineCrClBsa > 0 ? ` (تصحیح‌شده با BSA: ${formatNum(urineCrClBsa, 1)} mL/min/1.73m²)` : ''} | مرحله: ${stage.label}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>انتخاب روش محاسبه</InputSectionTitle>
          <SegmentedControl
            columns={2}
            value={method}
            onChange={setMethod}
            options={[
              { value: 'serum', label: 'CKD-EPI و کاکرافت-گالت' },
              { value: 'urine24', label: 'ادرار ۲۴ ساعته' },
            ]}
          />

          <InputSectionTitle>مشخصات بیمار و آزمایش</InputSectionTitle>
          <SegmentedControl
            label="جنسیت بیولوژیک"
            columns={2}
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'مرد' },
              { value: 'female', label: 'زن' },
            ]}
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <NumberField label="سن" value={age} onChange={setAge} unit="سال" min={18} max={120} />
            <NumberField label="وزن" value={weight} onChange={setWeight} unit="kg" min={20} max={250} />
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <NumberField
              label="کراتینین سرم (SCr)"
              value={scr}
              onChange={setScr}
              units={[
                { value: 'mg/dL', label: 'mg/dL' },
                { value: 'µmol/L', label: 'µmol/L' },
              ]}
              selectedUnit={scrUnit}
              onUnitChange={(u) => {
                const next = u as 'mg/dL' | 'µmol/L';
                if (next !== scrUnit && rawScr > 0) {
                  setScr(
                    next === 'µmol/L'
                      ? formatNum(mgDlToUmolCreatinine(rawScr), 1)
                      : formatNum(umolToMgDlCreatinine(rawScr), 2)
                  );
                }
                setScrUnit(next);
              }}
              step="0.01"
            />
            <NumberField
              label="قد (اختیاری برای BSA)"
              value={height}
              onChange={setHeight}
              unit="cm"
              min={100}
              max={230}
            />
          </div>

          {method === 'urine24' && (
            <>
              <InputSectionTitle>اطلاعات جمع‌آوری ادرار</InputSectionTitle>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <NumberField label="کراتینین ادرار (UCr)" value={uCr} onChange={setUCr} unit="mg/dL" />
                <NumberField label="حجم کل ادرار" value={uVol} onChange={setUVol} unit="mL" />
              </div>
              <NumberField label="مدت جمع‌آوری" value={durationH} onChange={setDurationH} unit="ساعت" />
            </>
          )}

          <PresetBar
            presets={[
              {
                label: 'مرد سالم ۴۵ ساله',
                onClick: () => {
                  setSex('male');
                  setAge('45');
                  setWeight('75');
                  setScrUnit('mg/dL');
                  setScr('0.95');
                },
              },
              {
                label: 'زن ۶۸ ساله (پایش CKD)',
                onClick: () => {
                  setSex('female');
                  setAge('68');
                  setWeight('62');
                  setScrUnit('mg/dL');
                  setScr('1.35');
                },
              },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label={
              method === 'serum'
                ? 'نرخ فیلتراسیون گلومرولی تخمینی (CKD-EPI 2021)'
                : 'کلیرانس کراتینین ادرار ۲۴ ساعته'
            }
            value={primaryValue > 0 ? formatNum(primaryValue, 1) : '—'}
            unit={method === 'serum' ? 'mL/min/1.73m²' : 'mL/min'}
            classification={stage.label}
            severity={stage.severity}
            subtitle={stage.description}
            secondaryMetrics={
              method === 'serum'
                ? [
                    { label: 'Cockcroft-Gault', value: formatNum(cg, 1), unit: 'mL/min' },
                    {
                      label: 'CG تعدیل با BSA',
                      value: cgBsa > 0 ? formatNum(cgBsa, 1) : '—',
                      unit: 'mL/min/1.73m²',
                    },
                    { label: 'سطح بدن (Mosteller)', value: bsa > 0 ? formatNum(bsa, 2) : '—', unit: 'm²' },
                  ]
                : [
                    { label: 'CKD-EPI 2021', value: formatNum(egfr, 1), unit: 'mL/min/1.73m²' },
                    {
                      label: 'ادرار ۲۴س با BSA',
                      value: urineCrClBsa > 0 ? formatNum(urineCrClBsa, 1) : '—',
                      unit: 'mL/min/1.73m²',
                    },
                    { label: 'کراتینین سرم', value: formatNum(scrMgDl, 2), unit: 'mg/dL' },
                  ]
            }
          />

          <RangeScaleSVG
            title="مقیاس طبقه‌بندی KDIGO (مرحله عملکرد کلیه)"
            value={primaryValue}
            min={0}
            max={120}
            unit="mL/min"
            zones={[
              { label: 'G5 (<15)', min: 0, max: 15, severity: 'critical' },
              { label: 'G4 (15–29)', min: 15, max: 30, severity: 'elevated' },
              { label: 'G3b (30–44)', min: 30, max: 45, severity: 'elevated' },
              { label: 'G3a (45–59)', min: 45, max: 60, severity: 'warning' },
              { label: 'G2 (60–89)', min: 60, max: 90, severity: 'info' },
              { label: 'G1 (≥90)', min: 90, max: 120, severity: 'normal' },
            ]}
          />

          <FormulaCard
            reference="National Kidney Foundation (NKF) · CKD-EPI 2021"
            steps={
              method === 'serum'
                ? [
                    {
                      label: 'معادله CKD-EPI 2021 (بدون ضریب نژاد)',
                      equation: `eGFR = 142 × min(${formatNum(scrMgDl, 2)}/${kappa}, 1)^(${alpha}) × max(${formatNum(scrMgDl, 2)}/${kappa}, 1)^(-1.200) × 0.9938^${ageN} × ${sexFactor} = ${formatNum(egfr, 1)}`,
                    },
                    {
                      label: 'فرمول کاکرافت-گالت (پرکاربرد در تنظیم دوز دارو)',
                      equation: `CrCl = [(140 - ${ageN}) × ${weightN}] / (72 × ${formatNum(scrMgDl, 2)})${sex === 'female' ? ' × 0.85' : ''} = ${formatNum(cg, 1)} mL/min`,
                    },
                  ]
                : [
                    {
                      label: 'فرمول کلیرانس ادرار ۲۴ ساعته',
                      equation: `CrCl = (${uCrN} × ${uVolN}) / (${formatNum(scrMgDl, 2)} × ${durN * 60}) = ${formatNum(urineCrCl, 1)} mL/min`,
                    },
                  ]
            }
          />

          <InterpretationPanel
            points={[
              'معادله CKD-EPI 2021 توسط بنیاد ملی کلیه (NKF) به عنوان استاندارد مرجع تشخیص و مرحله‌بندی بیماری مزمن کلیه توصیه می‌شود.',
              'در تنظیم دوز بسیاری از داروها (به‌ویژه آنتی‌بیوتیک‌ها و ضدانعقادها)، همچنان فرمول Cockcroft-Gault (بر حسب mL/min) در بروشورهای دارویی ملاک عمل است.',
              'برای تشخیص قطعی CKD، کاهش eGFR زیر ۶۰ یا وجود نشانگر آسیب کلیوی (مثل آلبومینوری uACR ≥ 30 mg/g) باید حداقل ۳ ماه تداوم داشته باشد.',
            ]}
            actionNote="در صورت تغییر ناگهانی کراتینین یا کاهش eGFR به زیر ۶۰، تکرار آزمایش و بررسی پروتئین/آلبومین ادرار با نظر پزشک توصیه می‌شود."
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'creatinine-clearance',
                toolTitle: 'محاسبه کلیرانس کراتینین و eGFR',
                primaryValue: formatNum(primaryValue, 1),
                primaryUnit: method === 'serum' ? 'mL/min/1.73m²' : 'mL/min',
                classification: stage.label,
                severity: stage.severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setAge('48');
              setWeight('76');
              setHeight('174');
              setScr('1.15');
              setScrUnit('mg/dL');
            }}
          />
        </>
      }
    />
  );
}

// 2. بررسی عدد کراتینین خون
export function SerumCreatinineTool({ onSaveHistory }: ToolProps) {
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('38');
  const [scr, setScr] = useState('1.05');
  const [unit, setUnit] = useState<'mg/dL' | 'µmol/L'>('mg/dL');

  const raw = parseFloat(scr) || 0;
  const scrMgDl = unit === 'mg/dL' ? raw : umolToMgDlCreatinine(raw);
  const scrUmol = mgDlToUmolCreatinine(scrMgDl);
  const ageN = parseFloat(age) || 0;

  const refLow = sex === 'male' ? 0.7 : 0.6;
  const refHigh = sex === 'male' ? 1.3 : 1.1;
  const egfr = calcCkdEpi2021(scrMgDl, ageN, sex);
  const stage = getCkdStage(egfr);

  let status = 'در محدوده مرجع طبیعی';
  let severity: ClinicalSeverity = 'normal';
  if (scrMgDl < refLow) {
    status = 'پایین‌تر از محدوده مرجع';
    severity = 'info';
  } else if (scrMgDl > refHigh && scrMgDl <= refHigh * 1.35) {
    status = 'کمی بالاتر از محدوده مرجع';
    severity = 'warning';
  } else if (scrMgDl > refHigh * 1.35 && scrMgDl <= 2.5) {
    status = 'بالا (نیازمند ارزیابی دقیق کلیه)';
    severity = 'elevated';
  } else if (scrMgDl > 2.5) {
    status = 'افزایش قابل‌توجه / شدید';
    severity = 'critical';
  }

  const summary = `کراتینین سرم: ${formatNum(scrMgDl, 2)} mg/dL (${formatNum(scrUmol, 0)} µmol/L) | وضعیت: ${status} | eGFR (CKD-EPI 2021): ${formatNum(egfr, 1)} mL/min/1.73m² (${stage.stage})`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>اطلاعات آزمایش</InputSectionTitle>
          <SegmentedControl
            label="جنسیت بیولوژیک"
            columns={2}
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'مرد (0.7–1.3)' },
              { value: 'female', label: 'زن (0.6–1.1)' },
            ]}
          />
          <NumberField
            label="مقدار کراتینین خون"
            value={scr}
            onChange={setScr}
            step="0.01"
            units={[
              { value: 'mg/dL', label: 'mg/dL' },
              { value: 'µmol/L', label: 'µmol/L' },
            ]}
            selectedUnit={unit}
            onUnitChange={(u) => {
              const next = u as 'mg/dL' | 'µmol/L';
              if (next !== unit && raw > 0) {
                setScr(
                  next === 'µmol/L'
                    ? formatNum(mgDlToUmolCreatinine(raw), 1)
                    : formatNum(umolToMgDlCreatinine(raw), 2)
                );
              }
              setUnit(next);
            }}
          />
          <NumberField label="سن (برای محاسبه هم‌زمان eGFR)" value={age} onChange={setAge} unit="سال" min={18} max={120} />
          <PresetBar
            presets={[
              { label: 'زن نرمال (0.8)', onClick: () => { setSex('female'); setUnit('mg/dL'); setScr('0.80'); } },
              { label: 'مرد مرزی (1.38)', onClick: () => { setSex('male'); setUnit('mg/dL'); setScr('1.38'); } },
              { label: 'افزایش واضح (2.1)', onClick: () => { setSex('male'); setUnit('mg/dL'); setScr('2.10'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="کراتینین خون (Serum Creatinine)"
            value={formatNum(scrMgDl, 2)}
            unit="mg/dL"
            classification={status}
            severity={severity}
            subtitle={`معادل ${formatNum(scrUmol, 0)} µmol/L · بازه مرجع معمول برای ${sex === 'male' ? 'مردان' : 'زنان'}: ${refLow} تا ${refHigh} mg/dL`}
            secondaryMetrics={[
              { label: 'eGFR (CKD-EPI 2021)', value: formatNum(egfr, 1), unit: 'mL/min/1.73m²' },
              { label: 'مرحله KDIGO', value: stage.stage },
              { label: 'بازه نرمال', value: `${refLow}–${refHigh}`, unit: 'mg/dL' },
            ]}
          />

          <RangeScaleSVG
            title="موقعیت کراتینین خون نسبت به بازه مرجع"
            value={scrMgDl}
            min={0.2}
            max={3.0}
            unit="mg/dL"
            zones={[
              { label: 'پایین', min: 0.2, max: refLow, severity: 'info' },
              { label: `طبیعی (${refLow}–${refHigh})`, min: refLow, max: refHigh, severity: 'normal' },
              { label: 'کمی بالا', min: refHigh, max: refHigh * 1.35, severity: 'warning' },
              { label: 'بالا', min: refHigh * 1.35, max: 3.0, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="National Kidney Foundation (NKF)"
            steps={[
              {
                label: 'تبدیل واحد استاندارد',
                equation: `SCr (µmol/L) = SCr (mg/dL) × 88.42 = ${formatNum(scrUmol, 1)} µmol/L`,
              },
              {
                label: 'محاسبه هم‌زمان eGFR',
                equation: `CKD-EPI 2021 (Age=${ageN}, Sex=${sex}) = ${formatNum(egfr, 1)} mL/min/1.73m²`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'تفسیر عدد کراتینین به‌تنهایی ممکن است گمراه‌کننده باشد؛ زیرا توده عضلانی، سن، جنسیت، مصرف گوشت پخته یا مکمل کراتین روی آن اثر می‌گذارند.',
              'کراتینین پایین معمولاً نشان‌دهنده توده عضلانی کم، سوءتغذیه یا کاهش فیزیولوژیک در دوران بارداری است.',
              'افزایش گذرا در کم‌آبی، ورزش سنگین یا مصرف داروهایی مانند تری‌متوپریم و سایمتیدین نیز دیده می‌شود.',
            ]}
            actionNote="بنیاد ملی کلیه توصیه می‌کند برای قضاوت واقعی درباره کارکرد کلیه، عدد کراتینین همیشه در کنار eGFR و آزمایش ادرار (پروتئین/آلبومین) تفسیر شود."
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'serum-creatinine',
                toolTitle: 'بررسی عدد کراتینین خون',
                primaryValue: formatNum(scrMgDl, 2),
                primaryUnit: 'mg/dL',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setScr('1.05');
              setAge('38');
              setUnit('mg/dL');
            }}
          />
        </>
      }
    />
  );
}

// 18. تفسیر Cast در آزمایش ادرار (StatPearls)
type CastType = 'hyaline' | 'granular' | 'rbc' | 'wbc' | 'waxy' | 'fatty' | 'epithelial' | 'broad';

const CAST_DATA: Record<
  CastType,
  {
    nameFa: string;
    nameEn: string;
    severity: ClinicalSeverity;
    clinicalStatus: string;
    composition: string;
    associations: string[];
    pearls: string;
  }
> = {
  hyaline: {
    nameFa: 'سیلندر هیالن (شفاف)',
    nameEn: 'Hyaline Cast',
    severity: 'normal',
    clinicalStatus: 'اغلب خوش‌خیم / غیراختصاصی',
    composition: 'پروتئین تام-هورسفال (Uromodulin) خالص بدون سلول',
    associations: [
      'در مقادیر کم (۰ تا ۲ در هر فیلد LPF) در افراد سالم طبیعی است.',
      'پس از ورزش سنگین، کم‌آبی بدن، تب، استرس یا مصرف دیورتیک افزایش می‌یابد.',
      'همراه با پروتئینوری قابل‌توجه می‌تواند در بیماری‌های گلومرولی یا نارسایی قلبی دیده شود.',
    ],
    pearls: 'اگر بیمار علامتی ندارد و پروتئینوری/هماچوری منفی است، وجود چند عدد سیلندر هیالن نیاز به اقدام فوری ندارد.',
  },
  granular: {
    nameFa: 'سیلندر گرانولار (دانه‌دار / قهوه‌ای گل‌آلود)',
    nameEn: 'Granular / Muddy Brown Cast',
    severity: 'elevated',
    clinicalStatus: 'نشانگر آسیب توبولار یا بیماری پارانشیمال کلیه',
    composition: 'بقایای تخریب‌شده سلول‌های اپیتلیال یا پروتئین‌های تجمع‌یافته',
    associations: [
      'سیلندر قهوه‌ای گل‌آلود (Muddy brown) کلاسیک‌ترین یافته نکروز حاد توبولار (ATN) است.',
      'در گلومرولونفریت، پیلونفریت یا نفریت بینابینی نیز ممکن است دیده شود.',
      'تعداد کم گرانولار ریز پس از ورزش شدید گاهی خوش‌خیم است.',
    ],
    pearls: 'وجود سیلندرهای گرانولار درشت یا قهوه‌ای گل‌آلود همراه با افزایش حاد کراتینین، بررسی فوری علت AKI را می‌طلبد.',
  },
  rbc: {
    nameFa: 'سیلندر گلبول قرمز',
    nameEn: 'RBC Cast',
    severity: 'critical',
    clinicalStatus: 'بسیار اختصاصی برای خونریزی گلومرولی',
    composition: 'اریتروسیت‌های محبوس در ماتریکس تام-هورسفال',
    associations: [
      'تقریباً پاتوگنومونیک گلومرولونفریت حاد و سندرم نفریتیک است.',
      'در واسکولیت‌های کلیوی (مثل ANCA، لوپوس نفریت، IgA نفروپاتی) و آندوکاردیت عفونی دیده می‌شود.',
      'گاهی همراه با گلبول‌های قرمز دیسمورفیک و آکانتوسیت‌ها گزارش می‌شود.',
    ],
    pearls: 'ارجاع فوری به نفرولوژی برای بررسی ایمونولوژیک و حفظ عملکرد کلیه حیاتی است.',
  },
  wbc: {
    nameFa: 'سیلندر گلبول سفید',
    nameEn: 'WBC Cast',
    severity: 'warning',
    clinicalStatus: 'نشانه التهاب یا عفونت پارانشیم کلیه',
    composition: 'لکوسیت‌ها (نوتروفیل/لنفوسیت) درون قالب توبولی',
    associations: [
      'کلاسیک در پیلونفریت حاد (عفونت دستگاه ادراری فوقانی / کلیه).',
      'در نفریت بینابینی حاد دارویی (AIN)، لوپوس نفریت و رد پیوند کلیه نیز دیده می‌شود.',
      'تمایزدهنده مهم پیلونفریت از سیستیت ساده (عفونت مثانه).',
    ],
    pearls: 'بررسی هم‌زمان تب، درد پهلو، کشت ادرار و سابقه مصرف داروهای جدید (مثل NSAID یا آنتی‌بیوتیک) توصیه می‌شود.',
  },
  waxy: {
    nameFa: 'سیلندر مومی',
    nameEn: 'Waxy Cast',
    severity: 'elevated',
    clinicalStatus: 'نشانه استاز طولانی‌مدت ادرار / CKD پیشرفته',
    composition: 'مرحله نهایی دژنراسیون سیلندرهای سلولی و گرانولار',
    associations: [
      'ظاهری همگن، شفاف تا مات، لبه‌های تیز و ترک‌خورده دارد.',
      'معمولاً در بیماری مزمن کلیه (CKD)، سندرم نفروتیک یا آسیب شدید توبولار پیشرفته دیده می‌شود.',
    ],
    pearls: 'حضور سیلندرهای مومی نشانه مزمن‌شدن و کاهش شدید جریان ادرار در نفرون‌های آسیب‌دیده است.',
  },
  fatty: {
    nameFa: 'سیلندر چربی (اجسام چربی بیضی)',
    nameEn: 'Fatty Cast / Oval Fat Bodies',
    severity: 'warning',
    clinicalStatus: 'بسیار مرتبط با پروتئینوری شدید و سندرم نفروتیک',
    composition: 'قطرات لیپیدی و کلسترول (ظاهر Maltese cross زیر نور پلاریزه)',
    associations: [
      'نشانه کلاسیک سندرم نفروتیک (پروتئینوری > 3.5 گرم در روز).',
      'در بیماری Minimal Change، FSGS، نفروپاتی دیابتی و نفروپاتی غشایی دیده می‌شود.',
    ],
    pearls: 'ارزیابی نسبت پروتئین به کراتینین ادرار (uPCR)، آلبومین سرم و پروفایل لیپید ضروری است.',
  },
  epithelial: {
    nameFa: 'سیلندر سلول‌های اپیتلیال توبولار',
    nameEn: 'Renal Tubular Epithelial (RTE) Cast',
    severity: 'elevated',
    clinicalStatus: 'نشانگر آسیب فعال سلول‌های توبول کلیه',
    composition: 'سلول‌های اپیتلیال توبول کلیه کنده شده',
    associations: [
      'در نکروز حاد توبولار (ATN) ایسکمیک یا ناشی از سموم/داروها (آمینوگلیکوزیدها، ماده حاجب).',
      'در نفریت بینابینی و برخی عفونت‌های ویروسی کلیه مشاهده می‌شود.',
    ],
    pearls: 'با توجه به پتانسیل برگشت‌پذیری ATN، اصلاح سریع کم‌آبی و قطع داروهای نفروتوکسیک بسیار مهم است.',
  },
  broad: {
    nameFa: 'سیلندر پهن (عریض)',
    nameEn: 'Broad Cast',
    severity: 'critical',
    clinicalStatus: 'نشانگر نارسایی مزمن و پیشرفته کلیه',
    composition: 'سیلندرهای بسیار عریض تشکیل‌شده در مجاری جمع‌کننده متسع',
    associations: [
      'به «سیلندر نارسایی کلیه» معروف است و از دیلاتاسیون جبرانی نفرون‌های باقی‌مانده حکایت دارد.',
      'تقریباً همیشه همراه با کاهش شدید eGFR و CKD پیشرفته است.',
    ],
    pearls: 'در کنار کراتینین، الکترولیت‌ها و سونوگرافی کلیه نیازمند پیگیری تخصصی نفرولوژی است.',
  },
};

export function UrinalysisCastTool({ onSaveHistory }: ToolProps) {
  const [selected, setSelected] = useState<CastType>('granular');
  const [qty, setQty] = useState<'rare' | 'few' | 'many'>('few');
  const [proteinuria, setProteinuria] = useState<'neg' | 'mild' | 'heavy'>('neg');

  const data = CAST_DATA[selected];
  const qtyLabel = qty === 'rare' ? 'نادر (0–2/LPF)' : qty === 'few' ? 'کم تا متوسط' : 'فراوان / متعدد';

  let effectiveSeverity = data.severity;
  if (selected === 'hyaline' && qty === 'many' && proteinuria === 'heavy') {
    effectiveSeverity = 'warning';
  }

  const summary = `تفسیر Cast ادراری: ${data.nameFa} (${data.nameEn}) | فراوانی: ${qtyLabel} | وضعیت: ${data.clinicalStatus}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>انتخاب نوع سیلندر (Cast) گزارش‌شده</InputSectionTitle>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(Object.keys(CAST_DATA) as CastType[]).map((key) => {
              const item = CAST_DATA[key];
              const active = selected === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  className={`cursor-pointer rounded-lg border px-3 py-2.5 text-right transition-all ${
                    active
                      ? 'border-[#0D7377] bg-teal-50/70 text-[#0D7377] dark:border-teal-500 dark:bg-teal-950/35 dark:text-teal-300'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 dark:border-slate-700/70 dark:bg-slate-900/50 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-semibold">{item.nameFa}</div>
                  <div className="mt-0.5 font-mono text-[10px] opacity-75" dir="ltr">
                    {item.nameEn}
                  </div>
                </button>
              );
            })}
          </div>

          <InputSectionTitle>یافته‌های همراه در برگه ادرار</InputSectionTitle>
          <SegmentedControl
            label="فراوانی در میدان میکروسکوپ (LPF)"
            columns={3}
            value={qty}
            onChange={setQty}
            options={[
              { value: 'rare', label: 'نادر' },
              { value: 'few', label: 'کم / متوسط' },
              { value: 'many', label: 'زیاد' },
            ]}
          />
          <SegmentedControl
            label="پروتئین ادرار (Proteinuria)"
            columns={3}
            value={proteinuria}
            onChange={setProteinuria}
            options={[
              { value: 'neg', label: 'منفی / Trace' },
              { value: 'mild', label: 'خفیف (+1/+2)' },
              { value: 'heavy', label: 'شدید (+3/+4)' },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="طبقه‌بندی میکروسکوپی رسوب ادرار"
            value={data.nameEn}
            classification={data.clinicalStatus}
            severity={effectiveSeverity}
            subtitle={`${data.nameFa} · فراوانی گزارش‌شده: ${qtyLabel}`}
          />

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111822]">
            <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              طرح شماتیک میکروسکوپی ({data.nameEn})
            </p>
            <CastIllustrationSVG type={selected} />
            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-100">ترکیب ساختاری: </span>
              {data.composition}
            </p>
          </div>

          <InterpretationPanel
            title="علل محتمل و تفسیر StatPearls"
            points={[
              ...data.associations,
              ...(proteinuria === 'heavy'
                ? ['همراهی با پروتئینوری شدید (+3 یا +4) احتمال آسیب گلومرولی یا سندرم نفروتیک را به شکل چشمگیری تقویت می‌کند.']
                : []),
            ]}
            actionNote={data.pearls}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'urinalysis-cast',
                toolTitle: 'تفسیر Cast در آزمایش ادرار',
                primaryValue: data.nameEn,
                classification: data.clinicalStatus,
                severity: effectiveSeverity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setSelected('hyaline');
              setQty('rare');
              setProteinuria('neg');
            }}
          />
        </>
      }
    />
  );
}

// 19. کراتینین و اوره در بارداری (AKID UK & Perinatology)
export function PregnancyRenalTool({ onSaveHistory }: ToolProps) {
  const [trimester, setTrimester] = useState<'t1' | 't2' | 't3'>('t2');
  const [scr, setScr] = useState('0.72');
  const [scrUnit, setScrUnit] = useState<'mg/dL' | 'µmol/L'>('mg/dL');
  const [nitrogenType, setNitrogenType] = useState<'bun' | 'urea_mg' | 'urea_mmol'>('bun');
  const [nitrogenVal, setNitrogenVal] = useState('10');

  const rawScr = parseFloat(scr) || 0;
  const scrMgDl = scrUnit === 'mg/dL' ? rawScr : umolToMgDlCreatinine(rawScr);
  const scrUmol = mgDlToUmolCreatinine(scrMgDl);

  const rawN = parseFloat(nitrogenVal) || 0;
  const bunMgDl =
    nitrogenType === 'bun'
      ? rawN
      : nitrogenType === 'urea_mg'
        ? ureaMgDlToBun(rawN)
        : ureaMmolToBunMgDl(rawN);
  const ureaMgDl = bunToUreaMgDl(bunMgDl);

  // Perinatology & AKID UK trimester ranges
  const ranges = {
    t1: { label: 'سه‌ماهه اول', scrLow: 0.4, scrHigh: 0.7, scrAlert: 0.87, bunLow: 7, bunHigh: 12 },
    t2: { label: 'سه‌ماهه دوم', scrLow: 0.4, scrHigh: 0.8, scrAlert: 0.87, bunLow: 3, bunHigh: 13 },
    t3: { label: 'سه‌ماهه سوم', scrLow: 0.4, scrHigh: 0.9, scrAlert: 0.92, bunLow: 3, bunHigh: 11 },
  }[trimester];

  const ratio = scrMgDl > 0 ? bunMgDl / scrMgDl : 0;

  let status = 'طبیعی برای بارداری';
  let severity: ClinicalSeverity = 'normal';
  if (scrMgDl > ranges.scrAlert || bunMgDl > ranges.bunHigh * 1.4) {
    status = 'بالا نسبت به محدوده بارداری (نیازمند ارزیابی فوری)';
    severity = 'critical';
  } else if (scrMgDl > ranges.scrHigh || bunMgDl > ranges.bunHigh) {
    status = 'مرزی / کمی بالاتر از محدوده مورد انتظار بارداری';
    severity = 'warning';
  } else if (scrMgDl < ranges.scrLow && scrMgDl > 0) {
    status = 'پایین (معمولاً ناشی از رقیق‌شدن و هایپرفیلتراسیون)';
    severity = 'info';
  }

  const summary = `بارداری (${ranges.label}) | کراتینین: ${formatNum(scrMgDl, 2)} mg/dL (${formatNum(scrUmol, 0)} µmol/L) | BUN: ${formatNum(bunMgDl, 1)} mg/dL (Urea: ${formatNum(ureaMgDl, 0)} mg/dL) | وضعیت: ${status}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>مرحله بارداری</InputSectionTitle>
          <SegmentedControl
            columns={3}
            value={trimester}
            onChange={setTrimester}
            options={[
              { value: 't1', label: 'سه‌ماهه ۱' },
              { value: 't2', label: 'سه‌ماهه ۲' },
              { value: 't3', label: 'سه‌ماهه ۳' },
            ]}
          />

          <InputSectionTitle>نتایج آزمایش کلیوی</InputSectionTitle>
          <NumberField
            label="کراتینین سرم"
            value={scr}
            onChange={setScr}
            step="0.01"
            units={[
              { value: 'mg/dL', label: 'mg/dL' },
              { value: 'µmol/L', label: 'µmol/L' },
            ]}
            selectedUnit={scrUnit}
            onUnitChange={(u) => {
              const next = u as 'mg/dL' | 'µmol/L';
              if (next !== scrUnit && rawScr > 0) {
                setScr(
                  next === 'µmol/L'
                    ? formatNum(mgDlToUmolCreatinine(rawScr), 1)
                    : formatNum(umolToMgDlCreatinine(rawScr), 2)
                );
              }
              setScrUnit(next);
            }}
          />

          <SelectField
            label="نوع عدد نیتروژن / اوره در برگه آزمایش"
            value={nitrogenType}
            onChange={setNitrogenType}
            options={[
              { value: 'bun', label: 'BUN (mg/dL) — رایج در ایران' },
              { value: 'urea_mg', label: 'Urea (mg/dL)' },
              { value: 'urea_mmol', label: 'Urea (mmol/L)' },
            ]}
          />

          <NumberField
            label="مقدار BUN یا اوره"
            value={nitrogenVal}
            onChange={setNitrogenVal}
            unit={nitrogenType === 'urea_mmol' ? 'mmol/L' : 'mg/dL'}
          />

          <PresetBar
            presets={[
              { label: 'سه‌ماهه ۲ طبیعی', onClick: () => { setTrimester('t2'); setScrUnit('mg/dL'); setScr('0.58'); setNitrogenType('bun'); setNitrogenVal('8'); } },
              { label: 'هشدار بارداری (0.95)', onClick: () => { setTrimester('t2'); setScrUnit('mg/dL'); setScr('0.95'); setNitrogenType('bun'); setNitrogenVal('17'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label={`ارزیابی کراتینین و اوره در ${ranges.label}`}
            value={formatNum(scrMgDl, 2)}
            unit="mg/dL"
            classification={status}
            severity={severity}
            subtitle={`بازه مرجع کراتینین در ${ranges.label}: ${ranges.scrLow}–${ranges.scrHigh} mg/dL · بازه BUN: ${ranges.bunLow}–${ranges.bunHigh} mg/dL`}
            secondaryMetrics={[
              { label: 'BUN معادل', value: formatNum(bunMgDl, 1), unit: 'mg/dL' },
              { label: 'اوره (Urea)', value: formatNum(ureaMgDl, 1), unit: 'mg/dL' },
              { label: 'نسبت BUN/Cr', value: ratio > 0 ? formatNum(ratio, 1) : '—' },
            ]}
          />

          <RangeScaleSVG
            title={`مقیاس کراتینین اختصاصی بارداری (${ranges.label})`}
            value={scrMgDl}
            min={0.2}
            max={1.4}
            unit="mg/dL"
            zones={[
              { label: 'پایین', min: 0.2, max: ranges.scrLow, severity: 'info' },
              { label: `مطلوب بارداری (${ranges.scrLow}–${ranges.scrHigh})`, min: ranges.scrLow, max: ranges.scrHigh, severity: 'normal' },
              { label: 'مرزی / مشکوک', min: ranges.scrHigh, max: ranges.scrAlert, severity: 'warning' },
              { label: `هشدار (>${ranges.scrAlert})`, min: ranges.scrAlert, max: 1.4, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="AKID UK Study & Perinatology.com"
            steps={[
              {
                label: 'رابطه تبدیل BUN و Urea',
                equation: `Urea (mg/dL) = BUN × 2.1428 = ${formatNum(ureaMgDl, 1)} mg/dL  |  SCr (µmol/L) = ${formatNum(scrUmol, 1)}`,
              },
              {
                label: 'نکته کلیدی بارداری',
                equation: `Upper alert (AKID UK ~97.5th percentile) ≈ 0.87 mg/dL (77 µmol/L)`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'در بارداری به دلیل افزایش ۴۰ تا ۵۰ درصدی GFR (هایپرفیلتراسیون فیزیولوژیک)، عدد کراتینین و اوره به‌طور طبیعی پایین‌تر از افراد غیرباردار است.',
              'عددی مثل 0.9 تا 1.0 mg/dL که در آزمایشگاه برای افراد غیرباردار «طبیعی» علامت می‌خورد، در بارداری می‌تواند نشانه آسیب حاد کلیه یا پره‌اکلامپسی باشد.',
              'فرمول‌های معمول eGFR (مانند CKD-EPI) در دوران بارداری معتبر نیستند و نباید به عنوان ملاک تصمیم‌گیری استفاده شوند.',
            ]}
            actionNote="در صورت افزایش کراتینین بالای محدوده سه‌ماهه یا بروز علائم فشار خون بالا، سردرد، تاری دید و پروتئینوری، مراجعه سریع به متخصص زنان/پریناتولوژی الزامی است."
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'pregnancy-renal',
                toolTitle: 'کراتینین و اوره در بارداری',
                primaryValue: formatNum(scrMgDl, 2),
                primaryUnit: 'mg/dL',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setTrimester('t2');
              setScr('0.72');
              setNitrogenVal('10');
            }}
          />
        </>
      }
    />
  );
}
