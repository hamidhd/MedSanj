import React, { useState } from 'react';
import {
  calcFraminghamHeartAge,
  calcPhenoAge,
  formatNum,
  mgDlToMmolGlucose,
  mgDlToUmolCreatinine,
  mmolToMgDlGlucose,
  Sex,
  umolToMgDlCreatinine,
} from '../../lib/medicalMath';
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
} from '../shared/ClinicalUI';

// 3. محاسبه سن بدن (سن زیستی: PhenoAge 2018 + Framingham Heart Age 2008)
export function BiologicalAgeTool({ onSaveHistory }: ToolProps) {
  const [tab, setTab] = useState<'pheno' | 'framingham'>('pheno');

  // PhenoAge state
  const [pAge, setPAge] = useState('40');
  const [albumin, setAlbumin] = useState('4.4'); // g/dL default
  const [albUnit, setAlbUnit] = useState<'g/dL' | 'g/L'>('g/dL');
  const [scr, setScr] = useState('0.90');
  const [scrUnit, setScrUnit] = useState<'mg/dL' | 'µmol/L'>('mg/dL');
  const [glucose, setGlucose] = useState('92');
  const [gluUnit, setGluUnit] = useState<'mg/dL' | 'mmol/L'>('mg/dL');
  const [crp, setCrp] = useState('0.12'); // mg/dL
  const [crpUnit, setCrpUnit] = useState<'mg/dL' | 'mg/L'>('mg/dL');
  const [lymph, setLymph] = useState('30');
  const [mcv, setMcv] = useState('89');
  const [rdw, setRdw] = useState('12.7');
  const [alp, setAlp] = useState('68');
  const [wbc, setWbc] = useState('6.1');

  // Framingham state
  const [fAge, setFAge] = useState('45');
  const [fSex, setFSex] = useState<Sex>('male');
  const [fBmi, setFBmi] = useState('25.8');
  const [fSbp, setFSbp] = useState('128');
  const [fTreated, setFTreated] = useState(false);
  const [fSmoke, setFSmoke] = useState(false);
  const [fDm, setFDm] = useState(false);

  // Convert PhenoAge inputs to Levine (2018) exact published units
  const albuminGL = albUnit === 'g/L' ? parseFloat(albumin) || 0 : (parseFloat(albumin) || 0) * 10;
  const creatinineUmol =
    scrUnit === 'µmol/L' ? parseFloat(scr) || 0 : mgDlToUmolCreatinine(parseFloat(scr) || 0);
  const glucoseMmol =
    gluUnit === 'mmol/L' ? parseFloat(glucose) || 0 : mgDlToMmolGlucose(parseFloat(glucose) || 0);
  const crpMgDl = crpUnit === 'mg/dL' ? parseFloat(crp) || 0 : (parseFloat(crp) || 0) / 10;

  const phenoRes = calcPhenoAge({
    age: parseFloat(pAge) || 40,
    albuminGL,
    creatinineUmol,
    glucoseMmol,
    crpMgDl: Math.max(crpMgDl, 0.01),
    lymphPct: parseFloat(lymph) || 30,
    mcvFl: parseFloat(mcv) || 90,
    rdwPct: parseFloat(rdw) || 12.8,
    alpUL: parseFloat(alp) || 70,
    wbc1000: parseFloat(wbc) || 6.0,
  });

  const framRes = calcFraminghamHeartAge({
    age: parseFloat(fAge) || 45,
    sex: fSex,
    bmi: parseFloat(fBmi) || 24,
    sbp: parseFloat(fSbp) || 120,
    treatedBp: fTreated,
    smoker: fSmoke,
    diabetes: fDm,
  });

  const activeDelta = tab === 'pheno' ? phenoRes.deltaYears : framRes.deltaYears;
  const activeBioAge = tab === 'pheno' ? phenoRes.phenoAge : framRes.heartAge;
  const activeChrono = tab === 'pheno' ? parseFloat(pAge) || 0 : parseFloat(fAge) || 0;

  let severity: ClinicalSeverity = 'normal';
  let status = 'جوان‌تر یا برابر با سن تقویمی';
  if (activeDelta > 7) {
    severity = 'critical';
    status = `پیرتر از سن تقویمی (+${formatNum(activeDelta, 1)} سال)`;
  } else if (activeDelta > 2.5) {
    severity = 'warning';
    status = `کمی بالاتر از سن تقویمی (+${formatNum(activeDelta, 1)} سال)`;
  } else if (activeDelta < -2.5) {
    severity = 'normal';
    status = `جوان‌تر از سن تقویمی (${formatNum(activeDelta, 1)} سال)`;
  } else {
    severity = 'info';
    status = 'هم‌تراز با سن تقویمی';
  }

  const summary =
    tab === 'pheno'
      ? `سن بیولوژیک PhenoAge: ${formatNum(phenoRes.phenoAge, 1)} سال (سن تقویمی: ${pAge}، اختلاف: ${phenoRes.deltaYears >= 0 ? '+' : ''}${formatNum(phenoRes.deltaYears, 1)} سال)`
      : `سن قلبی فرامینگهام: ${formatNum(framRes.heartAge, 1)} سال (ریسک قلبی ۱۰ ساله: ${formatNum(framRes.risk10yPct, 1)}٪)`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>انتخاب مدل علمی سن زیستی</InputSectionTitle>
          <SegmentedControl
            columns={2}
            value={tab}
            onChange={setTab}
            options={[
              { value: 'pheno', label: 'PhenoAge (۹ آزمایش)' },
              { value: 'framingham', label: 'سن قلب فرامینگهام' },
            ]}
          />

          {tab === 'pheno' ? (
            <>
              <NumberField label="سن تقویمی" value={pAge} onChange={setPAge} unit="سال" min={18} max={100} />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <NumberField
                  label="آلبومین"
                  value={albumin}
                  onChange={setAlbumin}
                  step="0.1"
                  units={[{ value: 'g/dL', label: 'g/dL' }, { value: 'g/L', label: 'g/L' }]}
                  selectedUnit={albUnit}
                  onUnitChange={(u) => {
                    const next = u as 'g/dL' | 'g/L';
                    const v = parseFloat(albumin) || 0;
                    if (next !== albUnit && v > 0) {
                      setAlbumin(next === 'g/L' ? formatNum(v * 10, 0) : formatNum(v / 10, 1));
                    }
                    setAlbUnit(next);
                  }}
                />
                <NumberField
                  label="کراتینین"
                  value={scr}
                  onChange={setScr}
                  step="0.01"
                  units={[{ value: 'mg/dL', label: 'mg/dL' }, { value: 'µmol/L', label: 'µmol/L' }]}
                  selectedUnit={scrUnit}
                  onUnitChange={(u) => {
                    const next = u as 'mg/dL' | 'µmol/L';
                    const v = parseFloat(scr) || 0;
                    if (next !== scrUnit && v > 0) {
                      setScr(
                        next === 'µmol/L'
                          ? formatNum(mgDlToUmolCreatinine(v), 1)
                          : formatNum(umolToMgDlCreatinine(v), 2)
                      );
                    }
                    setScrUnit(next);
                  }}
                />
                <NumberField
                  label="قند خون ناشتا"
                  value={glucose}
                  onChange={setGlucose}
                  units={[{ value: 'mg/dL', label: 'mg/dL' }, { value: 'mmol/L', label: 'mmol/L' }]}
                  selectedUnit={gluUnit}
                  onUnitChange={(u) => {
                    const next = u as 'mg/dL' | 'mmol/L';
                    const v = parseFloat(glucose) || 0;
                    if (next !== gluUnit && v > 0) {
                      setGlucose(
                        next === 'mmol/L'
                          ? formatNum(mgDlToMmolGlucose(v), 2)
                          : formatNum(mmolToMgDlGlucose(v), 0)
                      );
                    }
                    setGluUnit(next);
                  }}
                />
                <NumberField
                  label="CRP (حساسیت بالا)"
                  value={crp}
                  onChange={setCrp}
                  step="0.01"
                  units={[{ value: 'mg/dL', label: 'mg/dL' }, { value: 'mg/L', label: 'mg/L' }]}
                  selectedUnit={crpUnit}
                  onUnitChange={(u) => {
                    const next = u as 'mg/dL' | 'mg/L';
                    const v = parseFloat(crp) || 0;
                    if (next !== crpUnit && v > 0) {
                      setCrp(next === 'mg/L' ? formatNum(v * 10, 2) : formatNum(v / 10, 3));
                    }
                    setCrpUnit(next);
                  }}
                />
                <NumberField label="لنفوسیت (%)" value={lymph} onChange={setLymph} unit="%" />
                <NumberField label="MCV" value={mcv} onChange={setMcv} unit="fL" />
                <NumberField label="RDW" value={rdw} onChange={setRdw} unit="%" step="0.1" />
                <NumberField label="آلکالن فسفاتاز (ALP)" value={alp} onChange={setAlp} unit="U/L" />
              </div>
              <NumberField label="گلبول سفید (WBC)" value={wbc} onChange={setWbc} unit="×10³/µL" step="0.1" />
              <PresetBar
                presets={[
                  {
                    label: 'پروفایل جوان‌تر',
                    onClick: () => {
                      setPAge('40'); setAlbUnit('g/dL'); setAlbumin('4.7'); setScrUnit('mg/dL'); setScr('0.82');
                      setGluUnit('mg/dL'); setGlucose('84'); setCrpUnit('mg/dL'); setCrp('0.05');
                      setLymph('34'); setMcv('88'); setRdw('12.1'); setAlp('58'); setWbc('5.2');
                    },
                  },
                ]}
              />
            </>
          ) : (
            <>
              <SegmentedControl
                label="جنسیت"
                columns={2}
                value={fSex}
                onChange={setFSex}
                options={[{ value: 'male', label: 'مرد' }, { value: 'female', label: 'زن' }]}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <NumberField label="سن" value={fAge} onChange={setFAge} unit="سال" min={30} max={74} />
                <NumberField label="شاخص BMI" value={fBmi} onChange={setFBmi} unit="kg/m²" step="0.1" />
              </div>
              <NumberField label="فشار خون سیستولیک (عدد بالا)" value={fSbp} onChange={setFSbp} unit="mmHg" />
              <div className="space-y-2.5 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input type="checkbox" checked={fTreated} onChange={(e) => setFTreated(e.target.checked)} className="h-4 w-4 accent-[#0D7377]" />
                  <span>درمان دارویی فشار خون مصرف می‌کنم</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input type="checkbox" checked={fSmoke} onChange={(e) => setFSmoke(e.target.checked)} className="h-4 w-4 accent-[#0D7377]" />
                  <span>مصرف سیگار فعال</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input type="checkbox" checked={fDm} onChange={(e) => setFDm(e.target.checked)} className="h-4 w-4 accent-[#0D7377]" />
                  <span>سابقه دیابت</span>
                </label>
              </div>
            </>
          )}
        </>
      }
      results={
        <>
          <ResultHero
            label={tab === 'pheno' ? 'سن بیولوژیک (Levine PhenoAge)' : 'سن قلبی-عروقی (Framingham Heart Age)'}
            value={formatNum(activeBioAge, 1)}
            unit="سال"
            classification={status}
            severity={severity}
            subtitle={
              tab === 'pheno'
                ? `سن تقویمی شما ${activeChrono} سال است. اختلاف سن زیستی با سن تقویمی: ${activeDelta >= 0 ? '+' : ''}${formatNum(activeDelta, 1)} سال.`
                : `خطر ۱۰ ساله رویداد قلبی-عروقی بر پایه مدل بدون آزمایش فرامینگهام: ${formatNum(framRes.risk10yPct, 1)}٪`
            }
            secondaryMetrics={
              tab === 'pheno'
                ? [
                    { label: 'سن تقویمی', value: `${activeChrono}`, unit: 'سال' },
                    { label: 'اختلاف (Accel)', value: `${activeDelta >= 0 ? '+' : ''}${formatNum(activeDelta, 1)}`, unit: 'سال' },
                    { label: 'امتیاز خطر ۱۰ ساله', value: `${formatNum(phenoRes.mortalityScore10y, 2)}%` },
                  ]
                : [
                    { label: 'سن تقویمی', value: `${activeChrono}`, unit: 'سال' },
                    { label: 'ریسک CVD ده ساله', value: `${formatNum(framRes.risk10yPct, 1)}%` },
                    { label: 'اختلاف سن قلب', value: `${activeDelta >= 0 ? '+' : ''}${formatNum(activeDelta, 1)}`, unit: 'سال' },
                  ]
            }
          />

          <RangeScaleSVG
            title="مقایسه سن زیستی نسبت به سن تقویمی (اختلاف به سال)"
            value={activeDelta}
            min={-15}
            max={15}
            unit="yr"
            zones={[
              { label: 'جوان‌تر (<-2.5)', min: -15, max: -2.5, severity: 'normal' },
              { label: 'هم‌تراز (±2.5)', min: -2.5, max: 2.5, severity: 'info' },
              { label: 'کمی بالاتر', min: 2.5, max: 7, severity: 'warning' },
              { label: 'شتاب‌گرفته (>+7)', min: 7, max: 15, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference={
              tab === 'pheno'
                ? 'Levine et al., Aging (2018) · BioAge Package'
                : "D'Agostino et al., Circulation (2008)"
            }
            steps={
              tab === 'pheno'
                ? [
                    {
                      label: 'مدل خطی ۹ بیومارکر خون + سن',
                      equation: `xb = ${formatNum(phenoRes.xb, 4)}  |  M = 1 - exp(-exp(xb) × 197.218) = ${formatNum(phenoRes.mortalityScore10y / 100, 5)}`,
                    },
                    {
                      label: 'تبدیل به سن فنوتیپی',
                      equation: `PhenoAge = 141.50225 + ln(-0.00553 × ln(1 - M)) / 0.090165 = ${formatNum(phenoRes.phenoAge, 1)} yr`,
                    },
                  ]
                : [
                    {
                      label: 'ریسک قلبی-عروقی ۱۰ ساله (مدل BMI فرامینگهام)',
                      equation: `LinearSum = ${formatNum(framRes.linearSum, 4)}  |  Risk_10y = ${formatNum(framRes.risk10yPct, 1)}%  |  HeartAge = ${formatNum(framRes.heartAge, 1)} yr`,
                    },
                  ]
            }
          />

          <InterpretationPanel
            points={
              tab === 'pheno'
                ? [
                    'در فرمول PhenoAge، سه شاخص RDW، قند خون ناشتا و التهاب (CRP) بیشترین سهم را در افزایش سن زیستی دارند.',
                    'یک عفونت حاد یا سرماخوردگی می‌تواند CRP و WBC را موقتاً بالا ببرد و عدد PhenoAge را به‌طور کاذب پیرتر نشان دهد.',
                    'تبدیل خودکار واحدهای آزمایشگاهی (mg/dL و µmol/L و mg/L) در این ابزار دقیقاً مطابق واحدهای مقاله Levine 2018 انجام می‌شود.',
                  ]
                : [
                    'مدل بدون آزمایش فرامینگهام برای سنین ۳۰ تا ۷۴ سال اعتبارسنجی شده است.',
                    'ترک سیگار، کنترل فشار خون سیستولیک، بهبود خواب و فعالیت هوازی سریع‌ترین عوامل برای کاهش سن قلبی هستند.',
                  ]
            }
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'biological-age',
                toolTitle: tab === 'pheno' ? 'سن زیستی (PhenoAge)' : 'سن قلب (فرامینگهام)',
                primaryValue: formatNum(activeBioAge, 1),
                primaryUnit: 'سال',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
          />
        </>
      }
    />
  );
}

// 20. تست اضطراب اجتماعی (۱۴ سؤال — NIMH & NHS)
const QUESTIONS: { id: number; domain: 'fear' | 'avoid' | 'somatic'; text: string }[] = [
  { id: 1, domain: 'fear', text: 'ترس از قضاوت شدن، مورد انتقاد قرار گرفتن یا مسخره شدن در جمع' },
  { id: 2, domain: 'fear', text: 'نگرانی شدید پیش از حضور در مهمانی‌ها یا موقعیت‌های اجتماعی جدید' },
  { id: 3, domain: 'fear', text: 'احساس ناراحتی یا استرس هنگام صحبت کردن با افراد غریبه' },
  { id: 4, domain: 'fear', text: 'ترس از اینکه دیگران متوجه اضطراب یا دستپاچگی من شوند (سرخ شدن یا لرزش صدا)' },
  { id: 5, domain: 'fear', text: 'اضطراب هنگام صحبت یا ارائه در جمع کوچک یا بزرگ' },
  { id: 6, domain: 'avoid', text: 'اجتناب از رفتن به مهمانی‌ها، گردهمایی‌ها یا ملاقات‌های گروهی به دلیل اضطراب' },
  { id: 7, domain: 'avoid', text: 'دوری کردن از برقراری تماس چشمی یا شروع گفتگو با دیگران' },
  { id: 8, domain: 'avoid', text: 'پرهیز از خوردن، نوشیدن یا نوشتن در حضور دیگران' },
  { id: 9, domain: 'avoid', text: 'اجتناب از تماس تلفنی یا بیان نظر خود در جلسات و کلاس‌ها' },
  { id: 10, domain: 'avoid', text: 'لغو کردن قرارها یا فرصت‌های شغلی/تحصیلی برای جلوگیری از اضطراب اجتماعی' },
  { id: 11, domain: 'somatic', text: 'تپش قلب، تعریق، لرزش دست یا خشکی دهان در موقعیت‌های اجتماعی' },
  { id: 12, domain: 'somatic', text: 'احساس خالی شدن ذهن یا ناتوانی در پیدا کردن کلمات هنگام حرف زدن در جمع' },
  { id: 13, domain: 'fear', text: 'مرور مداوم و پر از خودسرزنشی مکالمات گذشته پس از ترک جمع' },
  { id: 14, domain: 'avoid', text: 'تأثیر منفی این ترس‌ها و اجتناب‌ها بر کیفیت زندگی، کار یا روابط دوستانه' },
];

const ANSWER_LABELS = [
  { val: 0, label: 'اصلاً' },
  { val: 1, label: 'کمی' },
  { val: 2, label: 'متوسط / اغلب' },
  { val: 3, label: 'شدید / همیشه' },
];

export function SocialAnxietyTool({ onSaveHistory }: ToolProps) {
  const [answers, setAnswers] = useState<number[]>(Array(14).fill(0));
  const [submitted, setSubmitted] = useState(false);

  const total = answers.reduce((acc, v) => acc + v, 0);
  const fearScore = QUESTIONS.filter((q) => q.domain === 'fear').reduce((acc, q) => acc + answers[q.id - 1], 0);
  const avoidScore = QUESTIONS.filter((q) => q.domain === 'avoid').reduce((acc, q) => acc + answers[q.id - 1], 0);
  const somaticScore = QUESTIONS.filter((q) => q.domain === 'somatic').reduce((acc, q) => acc + answers[q.id - 1], 0);

  let level = 'حداقل / در محدوده طبیعی (۰ تا ۱۰)';
  let severity: ClinicalSeverity = 'normal';
  let desc = 'نشانه‌های گزارش‌شده در محدوده خفیف یا کم‌خطر قرار دارند.';
  if (total >= 31) {
    level = 'شدید / قابل‌توجه (۳۱ تا ۴۲)';
    severity = 'critical';
    desc = 'علائم اضطراب اجتماعی تأثیر جدی بر زندگی روزمره دارند؛ مشاوره با روانپزشک یا روان‌شناس بالینی (مانند درمان CBT) به‌شدت توصیه می‌شود.';
  } else if (total >= 21) {
    level = 'متوسط (۲۱ تا ۳۰)';
    severity = 'elevated';
    desc = 'نشانه‌ها قابل‌توجه است و ارزیابی تخصصی توسط مشاور یا متخصص سلامت روان می‌تواند بسیار کمک‌کننده باشد.';
  } else if (total >= 11) {
    level = 'خفیف (۱۱ تا ۲۰)';
    severity = 'warning';
    desc = 'برخی نشانه‌های ترس یا اجتناب اجتماعی وجود دارد؛ تمرین‌های خودیاری و مواجهه تدریجی مفید هستند.';
  }

  const summary = `تست اضطراب اجتماعی (۱۴ سؤال): امتیاز کل ${total} از ۴۲ | سطح: ${level} | ترس: ${fearScore}/18، اجتناب: ${avoidScore}/18، جسمی: ${somaticScore}/6`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111822] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              پرسشنامه غربالگری ۱۴ سؤالی (بر مبنای NIMH و NHS)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              پاسخ دهید هر مورد طی ۴ هفته گذشته چقدر برای شما صدق کرده است.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400" dir="ltr">
            {total} / 42
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="space-y-2.5 py-3.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-xs font-semibold text-[#0D7377] tabular-nums dark:text-teal-400">
                  {String(q.id).padStart(2, '0')}
                </span>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {q.text}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {ANSWER_LABELS.map((opt) => {
                  const active = answers[q.id - 1] === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => {
                        const next = [...answers];
                        next[q.id - 1] = opt.val;
                        setAnswers(next);
                      }}
                      className={`cursor-pointer rounded-lg border px-2 py-2 text-xs font-medium transition-all ${
                        active
                          ? 'border-[#0D7377] bg-teal-50/80 text-[#0D7377] dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                          : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-slate-400'
                      }`}
                    >
                      {opt.label} ({opt.val})
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="cursor-pointer rounded-lg bg-[#0D7377] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0A5C5F]"
          >
            ثبت و مشاهده جمع‌بندی نهایی
          </button>
        </div>
      </div>

      <div className="space-y-5 lg:sticky lg:top-20 lg:col-span-5">
        <ResultHero
          label="نتیجه غربالگری اضطراب اجتماعی"
          value={`${total}`}
          unit="/ 42"
          classification={level}
          severity={severity}
          subtitle={desc}
          secondaryMetrics={[
            { label: 'ترس و نگرانی', value: `${fearScore}`, unit: '/ 18' },
            { label: 'اجتناب رفتاری', value: `${avoidScore}`, unit: '/ 18' },
            { label: 'علائم جسمی', value: `${somaticScore}`, unit: '/ 6' },
          ]}
        />

        <RangeScaleSVG
          title="مقیاس شدت علائم (۰ تا ۴۲)"
          value={total}
          min={0}
          max={42}
          zones={[
            { label: 'حداقل (0–10)', min: 0, max: 11, severity: 'normal' },
            { label: 'خفیف (11–20)', min: 11, max: 21, severity: 'warning' },
            { label: 'متوسط (21–30)', min: 21, max: 31, severity: 'elevated' },
            { label: 'شدید (31–42)', min: 31, max: 42, severity: 'critical' },
          ]}
        />

        {submitted && (
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-teal-800 dark:border-teal-900 dark:bg-teal-950/35 dark:text-teal-300">
            نتیجه شما در پنل سمت چپ به‌روزرسانی شد. می‌توانید خلاصه آن را کپی کنید یا در سوابق محلی ذخیره نمایید.
          </div>
        )}

        <InterpretationPanel
          title="راهکارهای مبتنی بر شواهد (NIMH & NHS)"
          points={[
            'این پرسشنامه یک ابزار غربالگری آموزشی است و جایگزین تشخیص بالینی توسط متخصص سلامت روان نیست.',
            'درمان شناختی‌رفتاری (CBT) و مواجهه تدریجی یکی از مؤثرترین روش‌های اثبات‌شده برای اضطراب اجتماعی هستند.',
            'تنفس آرام دیافراگمی و کاهش تمرکز افراطی روی خود (مقایسه ذهنی با دیگران) علائم جسمی را کاهش می‌دهد.',
          ]}
          summaryText={summary}
          onSave={() =>
            onSaveHistory({
              toolId: 'social-anxiety',
              toolTitle: 'تست اضطراب اجتماعی',
              primaryValue: `${total}`,
              primaryUnit: '/42',
              classification: level,
              severity,
              summaryText: summary,
            })
          }
          onReset={() => {
            setAnswers(Array(14).fill(0));
            setSubmitted(false);
          }}
        />
      </div>
    </div>
  );
}
