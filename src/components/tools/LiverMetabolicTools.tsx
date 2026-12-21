import React, { useState } from 'react';
import {
  calcBMI,
  calcFib4,
  calcIdealBodyWeight,
  calcMifflinStJeor,
  calcRevisedHarrisBenedict,
  formatNum,
  Sex,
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
  SelectField,
} from '../shared/ClinicalUI';

// 4. محاسبه‌گر FIB-4 کبد چرب
export function Fib4Tool({ onSaveHistory }: ToolProps) {
  const [age, setAge] = useState('52');
  const [ast, setAst] = useState('46');
  const [alt, setAlt] = useState('58');
  const [plt, setPlt] = useState('195');
  const [pltUnit, setPltUnit] = useState<'10e9' | 'uL'>('10e9');

  const ageN = parseFloat(age) || 0;
  const astN = parseFloat(ast) || 0;
  const altN = parseFloat(alt) || 0;
  const rawPlt = parseFloat(plt) || 0;
  const plt10e9 = pltUnit === '10e9' ? rawPlt : rawPlt / 1000;

  const fib4 = calcFib4(ageN, astN, altN, plt10e9);
  const lowCutoff = ageN >= 65 ? 2.0 : 1.3;

  let label = 'خطر پایین فیبروز پیشرفته';
  let severity: ClinicalSeverity = 'normal';
  let desc = 'احتمال وجود فیبروز پیشرفته کبد (F3–F4) کم است.';
  if (fib4 >= 2.67) {
    label = 'خطر بالای فیبروز پیشرفته';
    severity = 'critical';
    desc = 'احتمال قابل‌توجه فیبروز پیشرفته یا سیروز؛ ارجاع به متخصص گوارش و کبد برای ارزیابی تکمیلی توصیه می‌شود.';
  } else if (fib4 >= lowCutoff) {
    label = 'محدوده بینابینی / نامشخص';
    severity = 'warning';
    desc = 'نیاز به بررسی تکمیلی غیرتهاجمی مانند الاستوگرافی کبد (FibroScan) یا شاخص ELF دارد.';
  }

  const summary = `شاخص FIB-4: ${formatNum(fib4, 2)} | طبقه‌بندی: ${label} (سن: ${ageN}، AST: ${astN}، ALT: ${altN}، پلاکت: ${formatNum(plt10e9, 0)} ×10⁹/L)`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>متغیرهای شاخص FIB-4</InputSectionTitle>
          <NumberField label="سن" value={age} onChange={setAge} unit="سال" min={18} max={100} />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <NumberField label="آنزیم AST (SGOT)" value={ast} onChange={setAst} unit="U/L" />
            <NumberField label="آنزیم ALT (SGPT)" value={alt} onChange={setAlt} unit="U/L" />
          </div>
          <NumberField
            label="تعداد پلاکت (PLT)"
            value={plt}
            onChange={setPlt}
            units={[
              { value: '10e9', label: '×10⁹/L' },
              { value: 'uL', label: 'cells/µL' },
            ]}
            selectedUnit={pltUnit}
            onUnitChange={(u) => {
              const next = u as '10e9' | 'uL';
              if (next !== pltUnit && rawPlt > 0) {
                setPlt(next === 'uL' ? String(Math.round(rawPlt * 1000)) : formatNum(rawPlt / 1000, 0));
              }
              setPltUnit(next);
            }}
            hint="مثلاً 220 یا 220000"
          />
          <PresetBar
            presets={[
              { label: 'خطر پایین', onClick: () => { setAge('40'); setAst('28'); setAlt('34'); setPltUnit('10e9'); setPlt('245'); } },
              { label: 'بینابینی', onClick: () => { setAge('55'); setAst('48'); setAlt('52'); setPltUnit('10e9'); setPlt('180'); } },
              { label: 'خطر بالا', onClick: () => { setAge('62'); setAst('78'); setAlt('60'); setPltUnit('10e9'); setPlt('125'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="امتیاز FIB-4 (برآورد فیبروز کبد)"
            value={fib4 > 0 ? formatNum(fib4, 2) : '—'}
            classification={label}
            severity={severity}
            subtitle={desc}
            secondaryMetrics={[
              { label: 'آستانه پایین', value: `< ${lowCutoff}` },
              { label: 'آستانه بالا', value: '> 2.67' },
              { label: 'نسبت AST/ALT', value: altN > 0 ? formatNum(astN / altN, 2) : '—' },
            ]}
          />

          <RangeScaleSVG
            title={ageN >= 65 ? 'مقیاس FIB-4 تعدیل‌شده برای سن ۶۵ سال به بالا' : 'مقیاس استاندارد FIB-4'}
            value={fib4}
            min={0}
            max={4.5}
            zones={[
              { label: `خطر پایین (<${lowCutoff})`, min: 0, max: lowCutoff, severity: 'normal' },
              { label: `بینابینی (${lowCutoff}–2.67)`, min: lowCutoff, max: 2.67, severity: 'warning' },
              { label: 'خطر بالا (>2.67)', min: 2.67, max: 4.5, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="Sterling et al. · راهنمای ACG 2017 & AASLD"
            steps={[
              {
                label: 'فرمول استاندارد FIB-4',
                equation: `FIB-4 = (Age × AST) / (Platelets × √ALT) = (${ageN} × ${astN}) / (${formatNum(plt10e9, 1)} × √${altN}) = ${formatNum(fib4, 2)}`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'شاخص FIB-4 بهترین عملکرد را در افراد ۳۵ تا ۶۵ سال دارد. در سن کمتر از ۳۵ سال دقت آن محدودتر است و در سن ۶۵ سال به بالا آستانه رد فیبروز به ۲.۰ افزایش می‌یابد.',
              'در کبد چرب متابولیک (MASLD/NAFLD)، FIB-4 زیر ۱.۳ ارزش اخباری منفی (NPV) حدود ۹۰٪ برای رد فیبروز پیشرفته دارد.',
              'در بیماری‌های حاد کبدی (جهش شدید آنزیم‌ها) یا کاهش پلاکت با علل غیـرکبدی ممکن است نتیجه به‌طور کاذب بالا شود.',
            ]}
            actionNote={
              fib4 >= 2.67
                ? 'ارجاع به متخصص گوارش/کبد و انجام الاستوگرافی کبد (FibroScan) توصیه می‌شود.'
                : fib4 >= lowCutoff
                  ? 'انجام فیبرواسکن یا آزمایش‌های اختصاصی فیبروز کبد طبق راهنمای ACG/AASLD پیشنهاد می‌شود.'
                  : 'اصلاح سبک زندگی (کنترل وزن، فعالیت هوازی و کنترل قند/چربی) و پایش دوره‌ای ۱ تا ۳ ساله.'
            }
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'fib-4',
                toolTitle: 'محاسبه‌گر FIB-4 کبد چرب',
                primaryValue: formatNum(fib4, 2),
                classification: label,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setAge('52');
              setAst('46');
              setAlt('58');
              setPlt('195');
              setPltUnit('10e9');
            }}
          />
        </>
      }
    />
  );
}

// 5. بررسی عدد AST و ALT
export function AstAltTool({ onSaveHistory }: ToolProps) {
  const [sex, setSex] = useState<Sex>('male');
  const [ast, setAst] = useState('42');
  const [alt, setAlt] = useState('68');
  const [customUlnAlt, setCustomUlnAlt] = useState('');
  const [customUlnAst, setCustomUlnAst] = useState('');

  const astN = parseFloat(ast) || 0;
  const altN = parseFloat(alt) || 0;
  const ulnAlt = parseFloat(customUlnAlt) || (sex === 'male' ? 33 : 25);
  const ulnAst = parseFloat(customUlnAst) || (sex === 'male' ? 35 : 31);

  const multAlt = altN / ulnAlt;
  const multAst = astN / ulnAst;
  const maxMult = Math.max(multAlt, multAst);
  const ratio = altN > 0 ? astN / altN : 0;

  let tier = 'نرمال';
  let severity: ClinicalSeverity = 'normal';
  if (maxMult > 15) {
    tier = 'افزایش شدید (>15× ULN)';
    severity = 'critical';
  } else if (maxMult >= 5) {
    tier = 'افزایش متوسط تا شدید (5–15× ULN)';
    severity = 'elevated';
  } else if (maxMult >= 2) {
    tier = 'افزایش خفیف (2–5× ULN)';
    severity = 'warning';
  } else if (maxMult > 1) {
    tier = 'افزایش مرزی (<2× ULN)';
    severity = 'info';
  }

  let patternNote = 'در محدوده طبیعی بدون الگوی آسیب فعال کبدی.';
  if (maxMult > 1) {
    if (ratio >= 2.0 && astN < 500) {
      patternNote = 'نسبت AST/ALT ≥ 2 بیشتر مطرح‌کننده آسیب الکلی کبد (یا کمبود ویتامین B6 / علت غیرکبدی مثل عضله) است.';
    } else if (ratio > 1.0 && ratio < 2.0) {
      patternNote = 'غلبه AST بر ALT (نسبت بین ۱ تا ۲) می‌تواند در پیشرفت فیبروز، سیروز، هپاتیت مزمن یا آسیب عضلانی دیده شود.';
    } else {
      patternNote = 'غلبه ALT بر AST (نسبت < 1) الگوی کلاسیک کبد چرب (MASLD/NAFLD)، هپاتیت ویروسی یا مصرف برخی داروهاست.';
    }
  }

  const summary = `AST: ${astN} U/L (${formatNum(multAst, 1)}×) | ALT: ${altN} U/L (${formatNum(multAlt, 1)}×) | نسبت AST/ALT: ${formatNum(ratio, 2)} | شدت (ACG 2017): ${tier}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>اطلاعات آنزیم‌های کبدی</InputSectionTitle>
          <SegmentedControl
            label="جنسیت (سقف واقعی ACG 2017)"
            columns={2}
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'مرد (ALT ≤ 33)' },
              { value: 'female', label: 'زن (ALT ≤ 25)' },
            ]}
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <NumberField label="AST (SGOT)" value={ast} onChange={setAst} unit="U/L" />
            <NumberField label="ALT (SGPT)" value={alt} onChange={setAlt} unit="U/L" />
          </div>
          <InputSectionTitle>سقف آزمایشگاه (اختیاری)</InputSectionTitle>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <NumberField
              label="ULN برای AST"
              value={customUlnAst}
              onChange={setCustomUlnAst}
              unit="U/L"
              placeholder={sex === 'male' ? '35' : '31'}
            />
            <NumberField
              label="ULN برای ALT"
              value={customUlnAlt}
              onChange={setCustomUlnAlt}
              unit="U/L"
              placeholder={sex === 'male' ? '33' : '25'}
            />
          </div>
        </>
      }
      results={
        <>
          <ResultHero
            label="نسبت De Ritis (AST / ALT)"
            value={altN > 0 ? formatNum(ratio, 2) : '—'}
            classification={tier}
            severity={severity}
            subtitle={patternNote}
            secondaryMetrics={[
              { label: 'AST نسبت به سقف', value: `${formatNum(multAst, 1)}×`, unit: `ULN ${ulnAst}` },
              { label: 'ALT نسبت به سقف', value: `${formatNum(multAlt, 1)}×`, unit: `ULN ${ulnAlt}` },
              { label: 'بیشترین ضریب', value: `${formatNum(maxMult, 1)}×` },
            ]}
          />

          <RangeScaleSVG
            title="طبقه‌بندی شدت افزایش آنزیم‌ها (ضریب نسبت به ULN · ACG 2017)"
            value={maxMult}
            min={0}
            max={20}
            unit="×"
            zones={[
              { label: 'نرمال (≤1×)', min: 0, max: 1, severity: 'normal' },
              { label: 'مرزی (<2×)', min: 1, max: 2, severity: 'info' },
              { label: 'خفیف (2–5×)', min: 2, max: 5, severity: 'warning' },
              { label: 'متوسط (5–15×)', min: 5, max: 15, severity: 'elevated' },
              { label: 'شدید (>15×)', min: 15, max: 20, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="American College of Gastroenterology (ACG 2017)"
            steps={[
              {
                label: 'محاسبه ضریب افزایش و نسبت De Ritis',
                equation: `ALT/ULN = ${altN}/${ulnAlt} = ${formatNum(multAlt, 2)}×  |  AST/ALT = ${astN}/${altN} = ${formatNum(ratio, 2)}`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'راهنمای ACG 2017 سقف نرمال واقعی ALT را برای مردان ۲۹ تا ۳۳ و برای زنان ۱۹ تا ۲۵ واحد در لیتر در نظر می‌گیرد (کمتر از عدد ۴۰ در بسیاری از برگه‌های آزمایش).',
              'ورزش سنگین بدنسازی طی ۴۸ تا ۷۲ ساعت پیش از آزمایش می‌تواند AST و ALT را به‌صورت غیرکبدی (از منشأ عضله) افزایش دهد.',
              'برای تفسیر کامل‌تر، بررسی بیلی‌روبین، آلکالن فسفاتاز (ALP)، GGT، سونوگرافی کبد و در صورت لزوم شاخص FIB-4 توصیه می‌شود.',
            ]}
            actionNote={
              maxMult > 5
                ? 'افزایش بیش از ۵ برابر نیازمند ارزیابی سریع پزشکی از نظر دارو، هپاتیت حاد، ایسکمی یا انسداد صفراوی است.'
                : 'تکرار آزمایش پس از قطع مکمل‌ها/الکل یا بررسی علل متابولیک با نظر پزشک.'
            }
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'ast-alt',
                toolTitle: 'بررسی عدد AST و ALT',
                primaryValue: formatNum(ratio, 2),
                primaryUnit: 'AST/ALT',
                classification: tier,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setAst('42');
              setAlt('68');
              setCustomUlnAlt('');
              setCustomUlnAst('');
            }}
          />
        </>
      }
    />
  );
}

// 6. محاسبه BMI و توده بدنی
export function BmiTool({ onSaveHistory }: ToolProps) {
  const [weight, setWeight] = useState('74');
  const [height, setHeight] = useState('175');

  const w = parseFloat(weight) || 0;
  const h = parseFloat(height) || 0;
  const res = calcBMI(w, h);

  let label = 'وزن طبیعی';
  let severity: ClinicalSeverity = 'normal';
  if (res.bmi < 18.5) {
    label = 'کم‌وزنی (< 18.5)';
    severity = 'info';
  } else if (res.bmi < 25) {
    label = 'وزن طبیعی (18.5–24.9)';
    severity = 'normal';
  } else if (res.bmi < 30) {
    label = 'اضافه‌وزن (25.0–29.9)';
    severity = 'warning';
  } else if (res.bmi < 35) {
    label = 'چاقی درجه ۱ (30.0–34.9)';
    severity = 'elevated';
  } else if (res.bmi < 40) {
    label = 'چاقی درجه ۲ (35.0–39.9)';
    severity = 'critical';
  } else {
    label = 'چاقی درجه ۳ (≥ 40)';
    severity = 'critical';
  }

  const summary = `BMI: ${formatNum(res.bmi, 1)} kg/m² (${label}) | بازه وزن سالم برای قد ${h} cm: ${formatNum(res.minHealthyWeight, 1)} تا ${formatNum(res.maxHealthyWeight, 1)} kg`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>اندازه‌گیری‌های بدن</InputSectionTitle>
          <NumberField label="وزن" value={weight} onChange={setWeight} unit="kg" min={15} max={300} />
          <NumberField label="قد" value={height} onChange={setHeight} unit="cm" min={80} max={240} />
          <PresetBar
            presets={[
              { label: 'طبیعی (68kg / 172cm)', onClick: () => { setWeight('68'); setHeight('172'); } },
              { label: 'اضافه‌وزن (84kg / 175cm)', onClick: () => { setWeight('84'); setHeight('175'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="شاخص توده بدنی (BMI)"
            value={res.bmi > 0 ? formatNum(res.bmi, 1) : '—'}
            unit="kg/m²"
            classification={label}
            severity={severity}
            subtitle={`بازه وزن سالم استاندارد برای قد ${h} سانتی‌متر: بین ${formatNum(res.minHealthyWeight, 1)} تا ${formatNum(res.maxHealthyWeight, 1)} کیلوگرم`}
            secondaryMetrics={[
              { label: 'شاخص پوندرال', value: formatNum(res.ponderal, 1), unit: 'kg/m³' },
              { label: 'سطح بدن (BSA)', value: formatNum(res.bsa, 2), unit: 'm²' },
              {
                label: 'فاصله تا بازه سالم',
                value:
                  w < res.minHealthyWeight
                    ? `+${formatNum(res.minHealthyWeight - w, 1)}`
                    : w > res.maxHealthyWeight
                      ? `-${formatNum(w - res.maxHealthyWeight, 1)}`
                      : '0',
                unit: 'kg',
              },
            ]}
          />

          <RangeScaleSVG
            title="مقیاس جهانی BMI (سازمان جهانی بهداشت)"
            value={res.bmi}
            min={14}
            max={45}
            unit="kg/m²"
            zones={[
              { label: 'کم‌وزن', min: 14, max: 18.5, severity: 'info' },
              { label: 'طبیعی', min: 18.5, max: 25, severity: 'normal' },
              { label: 'اضافه‌وزن', min: 25, max: 30, severity: 'warning' },
              { label: 'چاقی ۱', min: 30, max: 35, severity: 'elevated' },
              { label: 'چاقی ۲–۳', min: 35, max: 45, severity: 'critical' },
            ]}
          />

          <FormulaCard
            reference="WHO International BMI Classification"
            steps={[
              {
                label: 'فرمول BMI و شاخص پوندرال',
                equation: `BMI = ${w} / (${formatNum(h / 100, 2)})² = ${formatNum(res.bmi, 2)} kg/m²  |  PI = W / H³ = ${formatNum(res.ponderal, 2)} kg/m³`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'شاخص BMI ابزار غربالگری سریعی است، اما ترکیب بدن (نسبت عضله به چربی) را مستقیماً تفکیک نمی‌کند؛ بنابراین در ورزشکاران حرفه‌ای ممکن است به‌طور کاذب بالا باشد.',
              'برای ارزیابی دقیق‌تر خطر قلبی‌متابولیک، اندازه‌گیری دور کمر و نسبت دور کمر به قد (مطلوب < 0.5) توصیه می‌شود.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'bmi',
                toolTitle: 'محاسبه BMI و توده بدنی',
                primaryValue: formatNum(res.bmi, 1),
                primaryUnit: 'kg/m²',
                classification: label,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setWeight('74');
              setHeight('175');
            }}
          />
        </>
      }
    />
  );
}

// 7. محاسبه کالری روزانه (BMR & TDEE)
export function BmrTdeeTool({ onSaveHistory }: ToolProps) {
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('32');
  const [weight, setWeight] = useState('75');
  const [height, setHeight] = useState('176');
  const [activity, setActivity] = useState<'1.2' | '1.375' | '1.55' | '1.725' | '1.9'>('1.375');

  const w = parseFloat(weight) || 0;
  const h = parseFloat(height) || 0;
  const a = parseFloat(age) || 0;
  const mult = parseFloat(activity);

  const bmrMifflin = calcMifflinStJeor(w, h, a, sex);
  const bmrHarris = calcRevisedHarrisBenedict(w, h, a, sex);
  const tdee = bmrMifflin * mult;

  const summary = `BMR (Mifflin-St Jeor): ${Math.round(bmrMifflin)} kcal | کالری تثبیت روزانه (TDEE): ${Math.round(tdee)} kcal | کاهش وزن ملایم: ${Math.round(tdee - 300)} kcal`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>مشخصات فردی</InputSectionTitle>
          <SegmentedControl
            label="جنسیت"
            columns={2}
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'مرد' },
              { value: 'female', label: 'زن' },
            ]}
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <NumberField label="سن" value={age} onChange={setAge} unit="سال" />
            <NumberField label="وزن" value={weight} onChange={setWeight} unit="kg" />
            <NumberField label="قد" value={height} onChange={setHeight} unit="cm" />
          </div>
          <SelectField
            label="سطح فعالیت بدنی هفتگی"
            value={activity}
            onChange={setActivity}
            options={[
              { value: '1.2', label: 'کم‌تحرک (کار پشت میز، بدون ورزش) — ×1.2' },
              { value: '1.375', label: 'فعالیت سبک (۱–۳ روز ورزش در هفته) — ×1.375' },
              { value: '1.55', label: 'فعالیت متوسط (۳–۵ روز ورزش) — ×1.55' },
              { value: '1.725', label: 'فعالیت زیاد (۶–۷ روز ورزش سنگین) — ×1.725' },
              { value: '1.9', label: 'بسیار زیاد (ورزش حرفه‌ای/شغل سخت) — ×1.9' },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="کالری کل مصرفی روزانه (TDEE — تثبیت وزن)"
            value={tdee > 0 ? Math.round(tdee).toString() : '—'}
            unit="kcal / day"
            classification="نرخ متابولیسم پایه (Mifflin-St Jeor)"
            severity="normal"
            subtitle={`بدن شما در استراحت کامل روزانه حدود ${Math.round(bmrMifflin)} کیلوکالری انرژی مصرف می‌کند.`}
            secondaryMetrics={[
              { label: 'BMR میفلین', value: `${Math.round(bmrMifflin)}`, unit: 'kcal' },
              { label: 'BMR هریس-بندیکت', value: `${Math.round(bmrHarris)}`, unit: 'kcal' },
              { label: 'کاهش وزن (-500)', value: `${Math.round(Math.max(1200, tdee - 500))}`, unit: 'kcal' },
            ]}
          />

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111822]">
            <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
              برآورد کالری بر اساس هدف وزنی
            </div>
            <div className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {[
                { label: 'کاهش وزن سریع (~0.5 kg/هفته)', val: Math.max(1200, tdee - 500) },
                { label: 'کاهش وزن ملایم (~0.25 kg/هفته)', val: Math.max(1200, tdee - 250) },
                { label: 'تثبیت وزن فعلی', val: tdee },
                { label: 'افزایش وزن ملایم (~0.25 kg/هفته)', val: tdee + 250 },
                { label: 'افزایش وزن / حجم (~0.5 kg/هفته)', val: tdee + 500 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-slate-700 dark:text-slate-300">{row.label}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100" dir="ltr">
                    {Math.round(row.val)} kcal
                  </span>
                </div>
              ))}
            </div>
          </div>

          <FormulaCard
            reference="Mifflin-St Jeor (1990) · Revised Harris-Benedict (1984)"
            steps={[
              {
                label: 'معادله اصلی Mifflin-St Jeor (دقیق‌ترین معادله بالینی)',
                equation: `BMR = (10 × ${w}) + (6.25 × ${h}) - (5 × ${a}) ${sex === 'male' ? '+ 5' : '- 161'} = ${Math.round(bmrMifflin)} kcal`,
              },
              {
                label: 'انرژی کل روزانه (TDEE)',
                equation: `TDEE = ${Math.round(bmrMifflin)} × ${mult} = ${Math.round(tdee)} kcal/day`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'معادله Mifflin-St Jeor توسط آکادمی تغذیه و رژیم‌درمانی به عنوان دقیق‌ترین فرمول برآورد متابولیسم پایه در بزرگسالان شناخته می‌شود.',
              'برای پیشگیری از کمبودهای تغذیه‌ای، مصرف روزانه معمولاً نباید بدون نظارت پزشک یا متخصص تغذیه از ۱۲۰۰ کیلوکالری (زنان) و ۱۵۰۰ کیلوکالری (مردان) کمتر شود.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'bmr-tdee',
                toolTitle: 'محاسبه کالری روزانه (BMR)',
                primaryValue: `${Math.round(tdee)}`,
                primaryUnit: 'kcal/day',
                classification: `BMR: ${Math.round(bmrMifflin)} kcal`,
                severity: 'normal',
                summaryText: summary,
              })
            }
            onReset={() => {
              setAge('32');
              setWeight('75');
              setHeight('176');
              setActivity('1.375');
            }}
          />
        </>
      }
    />
  );
}

// 8. محاسبه وزن ایده‌آل
export function IdealWeightTool({ onSaveHistory }: ToolProps) {
  const [sex, setSex] = useState<Sex>('female');
  const [height, setHeight] = useState('166');
  const [frame, setFrame] = useState<'small' | 'medium' | 'large'>('medium');

  const h = parseFloat(height) || 0;
  const res = calcIdealBodyWeight(h, sex);
  const frameMult = frame === 'small' ? 0.9 : frame === 'large' ? 1.1 : 1.0;

  const avg = ((res.devine + res.robinson + res.miller + res.hamwi) / 4) * frameMult;
  const frameLabel = frame === 'small' ? 'ریز (-10%)' : frame === 'large' ? 'درشت (+10%)' : 'متوسط';

  const summary = `وزن ایده‌آل میانگین (${frameLabel}): ${formatNum(avg, 1)} kg | Devine: ${formatNum(res.devine * frameMult, 1)} kg | بازه BMI نرمال: ${formatNum(res.bmiLow, 1)}–${formatNum(res.bmiHigh, 1)} kg`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>مشخصات بدنی</InputSectionTitle>
          <SegmentedControl
            label="جنسیت"
            columns={2}
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'مرد' },
              { value: 'female', label: 'زن' },
            ]}
          />
          <NumberField label="قد" value={height} onChange={setHeight} unit="cm" min={130} max={230} />
          <SegmentedControl
            label="استخوان‌بندی (تنظیم کلاسیک ±10%)"
            columns={3}
            value={frame}
            onChange={setFrame}
            options={[
              { value: 'small', label: 'ریز' },
              { value: 'medium', label: 'متوسط' },
              { value: 'large', label: 'درشت' },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label={`میانگین وزن ایده‌آل (استخوان‌بندی ${frameLabel})`}
            value={avg > 0 ? formatNum(avg, 1) : '—'}
            unit="kg"
            classification={`بازه سالم BMI: ${formatNum(res.bmiLow, 1)}–${formatNum(res.bmiHigh, 1)} kg`}
            severity="normal"
            subtitle="مقایسه چهار فرمول مرجع بین‌المللی تنظیم‌شده بر اساس اندازه استخوان‌بندی."
          />

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111822]">
            <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
              مقایسه فرمول‌های کلاسیک وزن ایده‌آل (IBW)
            </div>
            <div className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {[
                { name: 'Devine (1974)', desc: 'استاندارد رایج پزشکی و دارویی', val: res.devine * frameMult },
                { name: 'Robinson (1983)', desc: 'نسخه اصلاح‌شده برای بزرگسالان', val: res.robinson * frameMult },
                { name: 'Miller (1983)', desc: 'بر پایه داده‌های بیمه‌ای استاندارد', val: res.miller * frameMult },
                { name: 'Hamwi (1964)', desc: 'فرمول سریع تغذیه بالینی', val: res.hamwi * frameMult },
              ].map((row) => (
                <div key={row.name} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100" dir="ltr">
                      {row.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.desc}</div>
                  </div>
                  <span className="font-mono text-base font-semibold text-[#0D7377] tabular-nums dark:text-teal-400" dir="ltr">
                    {formatNum(row.val, 1)} kg
                  </span>
                </div>
              ))}
            </div>
          </div>

          <FormulaCard
            reference="Devine · Robinson · Miller · Hamwi · WHO BMI"
            steps={[
              {
                label: 'فرمول مرجع Devine بر اساس اینچ بالای ۵ فوت (152.4 cm)',
                equation:
                  sex === 'male'
                    ? `IBW = 50.0 + 2.3 × (height_in - 60)`
                    : `IBW = 45.5 + 2.3 × (height_in - 60)`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'فرمول‌های IBW بیشتر برای قدهای بالای ۱۵۲ سانتی‌متر دقت دارند و معیاری تقریبی برای وزن هدف و محاسبات دارویی ارائه می‌دهند.',
              'هر عددی در محدوده BMI نرمال (۱۸.۵ تا ۲۴.۹) که با توده عضلانی خوب، انرژی مناسب و آزمایش‌های سالم همراه باشد می‌تواند وزن ایده‌آل فردی شما باشد.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'ideal-weight',
                toolTitle: 'محاسبه وزن ایده‌آل',
                primaryValue: formatNum(avg, 1),
                primaryUnit: 'kg',
                classification: `استخوان‌بندی ${frameLabel}`,
                severity: 'normal',
                summaryText: summary,
              })
            }
            onReset={() => {
              setHeight('166');
              setFrame('medium');
            }}
          />
        </>
      }
    />
  );
}

// 9. محاسبه آب موردنیاز بدن
export function DailyWaterTool({ onSaveHistory }: ToolProps) {
  const [weight, setWeight] = useState('72');
  const [exerciseMin, setExerciseMin] = useState('30');
  const [climate, setClimate] = useState<'normal' | 'hot'>('normal');
  const [condition, setCondition] = useState<'none' | 'pregnant' | 'breastfeeding'>('none');

  const w = parseFloat(weight) || 0;
  const ex = parseFloat(exerciseMin) || 0;

  const baseMl = w * 33; // Midpoint of 30–35 mL/kg standard
  const exerciseMl = (ex / 30) * 350;
  const subtotal = baseMl + exerciseMl;
  const climateMl = climate === 'hot' ? subtotal * 0.15 : 0;
  const condMl = condition === 'pregnant' ? 300 : condition === 'breastfeeding' ? 700 : 0;

  const totalMl = subtotal + climateMl + condMl;
  const totalL = totalMl / 1000;
  const glasses = Math.round(totalMl / 250);
  const directDrinksL = totalL * 0.8;

  const summary = `نیاز کل روزانه به آب: ${formatNum(totalL, 2)} لیتر (${glasses} لیوان ۲۵۰ میلی‌لیتری) | سهم تقریبی نوشیدنی‌ها: ${formatNum(directDrinksL, 1)} لیتر`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>وزن و شرایط روزانه</InputSectionTitle>
          <NumberField label="وزن" value={weight} onChange={setWeight} unit="kg" min={15} max={250} />
          <NumberField label="مدت ورزش روزانه" value={exerciseMin} onChange={setExerciseMin} unit="دقیقه" min={0} max={300} />
          <SegmentedControl
            label="شرایط آب‌وهوایی"
            columns={2}
            value={climate}
            onChange={setClimate}
            options={[
              { value: 'normal', label: 'معتدل' },
              { value: 'hot', label: 'گرم / تعریق زیاد (+15%)' },
            ]}
          />
          <SegmentedControl
            label="شرایط ویژه"
            columns={3}
            value={condition}
            onChange={setCondition}
            options={[
              { value: 'none', label: 'عادی' },
              { value: 'pregnant', label: 'بارداری (+0.3L)' },
              { value: 'breastfeeding', label: 'شیردهی (+0.7L)' },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="تخمین کل مایعات موردنیاز روزانه"
            value={totalL > 0 ? formatNum(totalL, 2) : '—'}
            unit="L / day"
            classification={`حدود ${glasses} لیوان ۲۵۰ میلی‌لیتری`}
            severity="info"
            subtitle={`حدود ۲۰٪ از این مقدار معمولاً از غذاها تأمین می‌شود؛ بنابراین نوشیدن مستقیم حدود ${formatNum(directDrinksL, 1)} لیتر آب و مایعات کافی است.`}
            secondaryMetrics={[
              { label: 'پایه وزنی (33 mL/kg)', value: formatNum(baseMl / 1000, 2), unit: 'L' },
              { label: 'افزوده ورزش', value: formatNum(exerciseMl / 1000, 2), unit: 'L' },
              { label: 'تعدیل اقلیم/شرایط', value: formatNum((climateMl + condMl) / 1000, 2), unit: 'L' },
            ]}
          />

          <FormulaCard
            reference="EFSA / NASEM Clinical Hydration Estimate"
            steps={[
              {
                label: 'معادله برآورد مایعات روزانه',
                equation: `Total = (${w} × 33 mL) + (${ex}/30 × 350 mL) + ${Math.round(climateMl)} + ${condMl} = ${Math.round(totalMl)} mL`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'در افراد مبتلا به نارسایی قلبی، بیماری مزمن کلیه پیشرفته (محدودیت مایعات) یا هیپوناترمی، میزان مجاز مصرف مایعات باید فقط توسط پزشک معالج تعیین شود.',
              'رنگ ادرار زرد بسیار روشن (کاهی) یکی از بهترین نشانه‌های عملی هیدراتاسیون کافی است.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'daily-water',
                toolTitle: 'محاسبه آب موردنیاز بدن',
                primaryValue: formatNum(totalL, 2),
                primaryUnit: 'L/day',
                classification: `${glasses} لیوان`,
                severity: 'info',
                summaryText: summary,
              })
            }
            onReset={() => {
              setWeight('72');
              setExerciseMin('30');
              setClimate('normal');
              setCondition('none');
            }}
          />
        </>
      }
    />
  );
}
