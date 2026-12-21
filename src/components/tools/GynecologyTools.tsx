import React, { useState } from 'react';
import {
  calcOvarianVolumeMl,
  e2PgMlToPmolL,
  e2PmolLToPgMl,
  formatNum,
} from '../../lib/medicalMath';
import { ClinicalSeverity, ToolProps } from '../../types/medical';
import {
  ConsoleLayout,
  EstradiolCurveSVG,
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

// 14. تفسیر آزمایش HPV و پاپ اسمیر (CDC, NCI, ACS, StatPearls)
type PapResult = 'NILM' | 'ASC-US' | 'LSIL' | 'ASC-H' | 'HSIL' | 'AGC' | 'SCC' | 'UNSAT';
type HpvResult = 'neg' | 'other_pos' | 'pos_unspec' | 'hpv18' | 'hpv16' | 'not_done';

export function HpvPapTool({ onSaveHistory }: ToolProps) {
  const [ageGroup, setAgeGroup] = useState<'u21' | '21_24' | '25_29' | '30_65' | 'o65'>('30_65');
  const [pap, setPap] = useState<PapResult>('ASC-US');
  const [hpv, setHpv] = useState<HpvResult>('other_pos');

  let title = 'غربالگری منظم روتین';
  let severity: ClinicalSeverity = 'normal';
  let desc = '';
  let points: string[] = [];

  if (pap === 'SCC') {
    title = 'ارجاع فوری به متخصص انکولوژی زنان';
    severity = 'critical';
    desc = 'گزارش سلول‌های بدخیم یا بسیار مشکوک نیازمند بررسی تشخیصی و بیوپسی فوری است.';
    points = ['این یافته به‌معنای ضرورت ارزیابی سریع بافتی است و نباید به تأخیر بیفتد.'];
  } else if (pap === 'HSIL' || pap === 'AGC' || pap === 'ASC-H') {
    title = 'ارجاع به کولپوسکوپی (توصیه اکید)';
    severity = 'critical';
    desc = `یافته ${pap} در سیتولوژی نشان‌دهنده احتمال قابل‌توجه تغییرات پیش‌سرطانی با درجه بالا یا منشأ غددی است.`;
    points = [
      pap === 'AGC'
        ? 'در گزارش AGC (سلول‌های غددی غیرطبیعی)، معمولاً علاوه بر کولپوسکوپی و نمونه‌برداری اندوسرویکال، در سنین ≥۳۵ سال ارزیابی آندومتر نیز لازم است.'
        : `در ${pap} حتی در صورت منفی‌بودن HPV نیز اغلب کولپوسکوپی (یا در شرایط خاص HSIL+HPV16 درمان تسریع‌شده) توصیه می‌شود.`,
    ];
  } else if (pap === 'UNSAT') {
    title = 'نمونه ناکافی — تکرار پاپ اسمیر';
    severity = 'info';
    desc = 'تعداد سلول‌ها یا کیفیت نمونه برای تفسیر مطمئن کافی نبوده است.';
    points = ['تکرار پاپ اسمیر معمولاً ۲ تا ۴ ماه بعد (پس از رفع التهاب یا خونریزی احتمالی) انجام می‌شود.'];
  } else if (hpv === 'hpv16' || hpv === 'hpv18') {
    title = `ارجاع به کولپوسکوپی (${hpv === 'hpv16' ? 'HPV 16' : 'HPV 18'} مثبت)`;
    severity = 'elevated';
    desc = 'تیپ‌های ۱۶ و ۱۸ مسئول حدود ۷۰٪ موارد سرطان دهانه رحم هستند؛ بنابراین حتی با پاپ اسمیر طبیعی (NILM) ارجاع مستقیم به کولپوسکوپی توصیه می‌شود.';
    points = ['HPV 16 بالاترین خطر پیشروی به ضایعه CIN 3+ را در میان ژنوتیپ‌های پرخطر دارد.'];
  } else if (pap === 'NILM' && hpv === 'neg') {
    title = 'طبیعی — غربالگری روتین ۵ ساله';
    severity = 'normal';
    desc = 'در صورت منفی‌بودن هم‌زمان پاپ اسمیر و HPV پرخطر (Co-testing)، خطر ایجاد ضایعه جدی بسیار ناچیز است.';
    points = ['ادامه غربالگری منظم هر ۵ سال یک‌بار (طبق راهنمای ACS/USPSTF برای سن ۳۰ تا ۶۵ سال).'];
  } else if (pap === 'NILM' && (hpv === 'other_pos' || hpv === 'pos_unspec')) {
    title = 'پیگیری با تکرار تست در ۱ سال (یا طبق سابقه)';
    severity = 'warning';
    desc = 'سلول‌های پاپ اسمیر طبیعی است، اما ویروس HPV پرخطر غیر ۱۶/۱۸ مثبت شده است.';
    points = [
      'بیشتر عفونت‌های HPV طی ۱ تا ۲ سال توسط سیستم ایمنی پاکسازی می‌شوند.',
      'تکرار تست هم‌زمان (Co-test) یا HPV اولیه ۱۲ ماه بعد توصیه می‌شود؛ در صورت مثبت‌بودن مداوم، کولپوسکوپی لازم است.',
    ];
  } else if (pap === 'NILM' && hpv === 'not_done') {
    title = 'پاپ اسمیر طبیعی — تکرار ۳ ساله';
    severity = 'normal';
    desc = 'نتیجه سیتولوژی بدون شواهد ضایعه داخل‌اپیتلیال یا بدخیمی است.';
    points = ['در صورت انجام فقط پاپ اسمیر (بدون HPV)، فاصله استاندارد غربالگری در سن ۲۱ تا ۶۵ سال معمولاً ۳ سال است.'];
  } else if (pap === 'ASC-US' && hpv === 'neg') {
    title = 'خطر پایین — تکرار تست در ۳ سال';
    severity = 'info';
    desc = 'تغییرات خفیف غیرقطعی در پاپ اسمیر همراه با HPV منفی خطر بسیار کمی برای ضایعه پیشرفته دارد.';
    points = ['تغییرات خفیف سلولی با HPV منفی اغلب به دلیل التهاب ساده، عفونت قارچی/باکتریایی یا خشکی است.'];
  } else if (pap === 'LSIL' && hpv === 'neg') {
    title = 'خطر پایین تا متوسط — تکرار تست در ۱ سال';
    severity = 'warning';
    desc = 'در راهنمای ASCCP 2019، LSIL با HPV منفی معمولاً با تکرار تست در ۱۲ ماه پیگیری می‌شود (مگر سابقه قبلی پرخطر).';
    points = ['پزشک با در نظر گرفتن نتایج غربالگری قبلی درباره پیگیری ۱ ساله یا کولپوسکوپی تصمیم می‌گیرد.'];
  } else if (pap === 'ASC-US' || pap === 'LSIL') {
    if (ageGroup === '21_24' || ageGroup === 'u21') {
      title = 'پیگیری محافظه‌کارانه با تکرار پاپ در ۱ سال';
      severity = 'warning';
      desc = 'در سنین ۲۱ تا ۲۴ سال میزان پاکسازی خودبه‌خودی HPV بسیار بالاست؛ لذا در اکثر موارد ASC-US/LSIL تکرار سیتولوژی سالانه ترجیح داده می‌شود.';
      points = ['در این رده سنی از اقدامات تهاجمی غیرضروری پرهیز می‌شود.'];
    } else {
      title = 'ارجاع به کولپوسکوپی';
      severity = 'elevated';
      desc = `ترکیب ${pap} با HPV پرخطر مثبت (یا انجام‌نشده در LSIL) معمولاً طبق راهنمای ASCCP نیازمند بررسی با کولپوسکوپی است.`;
      points = [
        pap === 'ASC-US'
          ? 'اگر تست HPV هنوز انجام نشده است، انجام «Reflex HPV» نخستین گام استاندارد است.'
          : 'در کولپوسکوپی دهانه رحم با بزرگنمایی بررسی و در صورت وجود ناحیه مشکوک بیوپسی انجام می‌شود.',
      ];
    }
  }

  const summary = `تفسیر پاپ/HPV | سن: ${ageGroup} | پاپ اسمیر: ${pap} | HPV: ${hpv} | توصیه راهنما: ${title}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>اطلاعات غربالگری دهانه رحم</InputSectionTitle>
          <SelectField
            label="گروه سنی بیمار"
            value={ageGroup}
            onChange={setAgeGroup}
            options={[
              { value: 'u21', label: 'زیر ۲۱ سال' },
              { value: '21_24', label: '۲۱ تا ۲۴ سال' },
              { value: '25_29', label: '۲۵ تا ۲۹ سال' },
              { value: '30_65', label: '۳۰ تا ۶۵ سال' },
              { value: 'o65', label: 'بالای ۶۵ سال' },
            ]}
          />
          <SelectField
            label="نتیجه پاپ اسمیر (Bethesda 2014)"
            value={pap}
            onChange={setPap}
            options={[
              { value: 'NILM', label: 'NILM — طبیعی / منفی از نظر ضایعه' },
              { value: 'ASC-US', label: 'ASC-US — تغییرات سنگفرشی نامشخص' },
              { value: 'LSIL', label: 'LSIL — ضایعه درجه پایین (CIN 1 احتمالی)' },
              { value: 'ASC-H', label: 'ASC-H — غیرقابل رد ضایعه درجه بالا' },
              { value: 'HSIL', label: 'HSIL — ضایعه سنگفرشی درجه بالا' },
              { value: 'AGC', label: 'AGC — سلول‌های غددی غیرطبیعی' },
              { value: 'SCC', label: 'SCC / بدخیمی — بسیار مشکوک به سرطان' },
              { value: 'UNSAT', label: 'Unsatisfactory — نمونه ناکافی' },
            ]}
          />
          <SelectField
            label="نتیجه آزمایش HPV پرخطر (HR-HPV)"
            value={hpv}
            onChange={setHpv}
            options={[
              { value: 'neg', label: 'منفی (Negative)' },
              { value: 'other_pos', label: 'مثبت — سایر تیپ‌های پرخطر (غیر 16/18)' },
              { value: 'pos_unspec', label: 'مثبت — تیپ نامشخص' },
              { value: 'hpv18', label: 'مثبت — HPV 18' },
              { value: 'hpv16', label: 'مثبت — HPV 16' },
              { value: 'not_done', label: 'انجام نشده' },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="راهنمای مدیریت ترکیبی پاپ اسمیر و HPV"
            value={pap}
            classification={title}
            severity={severity}
            subtitle={desc}
          />

          <FormulaCard
            reference="CDC · NCI · ACS · StatPearls · ASCCP 2019"
            steps={[
              {
                label: 'الگوریتم تریاژ مبتنی بر خطر',
                equation: `Age=${ageGroup} | Cytology=${pap} | HR-HPV=${hpv}`,
                detail: 'تفسیر نهایی بر اساس سابقه آزمایش‌های قبلی (۳ تا ۵ سال اخیر) توسط پزشک متخصص زنان شخصی‌سازی می‌شود.',
              },
            ]}
          />

          <InterpretationPanel
            points={[
              ...points,
              'در زنان بالای ۳۰ سال، منفی‌بودن هم‌زمان HPV و پاپ اسمیر بالاترین اطمینان غربالگری را فراهم می‌کند.',
              'وجود عفونت HPV به‌تنهایی به معنای سرطان نیست و بسیار شایع است؛ هدف غربالگری شناسایی و درمان زودهنگام تغییرات پیش‌سرطانی است.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'hpv-pap',
                toolTitle: 'تفسیر آزمایش HPV و پاپ اسمیر',
                primaryValue: pap,
                classification: title,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setAgeGroup('30_65');
              setPap('ASC-US');
              setHpv('other_pos');
            }}
          />
        </>
      }
    />
  );
}

// 15. خوانش جواب کولپوسکوپی و بیوپسی (ASCCP 2019 & IARC)
type BiopsyType = 'negative' | 'inflammation' | 'cin1' | 'cin2' | 'cin3' | 'ais' | 'invasive';

export function ColposcopyBiopsyTool({ onSaveHistory }: ToolProps) {
  const [biopsy, setBiopsy] = useState<BiopsyType>('cin1');
  const [priorSeverity, setPriorSeverity] = useState<'low' | 'high'>('low');
  const [tzType, setTzType] = useState<'1' | '2' | '3'>('1');
  const [fertility, setFertility] = useState<'standard' | 'young_desire' | 'pregnant'>('standard');

  let title = '';
  let termDesc = '';
  let severity: ClinicalSeverity = 'normal';
  let management = '';

  if (biopsy === 'negative') {
    title = 'بیوپسی منفی / بافت طبیعی';
    termDesc = 'هیچ ضایعه پیش‌سرطانی یا بدخیمی در نمونه بافتی دیده نشده است.';
    severity = 'normal';
    management =
      priorSeverity === 'high'
        ? 'در صورت ناسازگاری با تست قبلی پرخطر (مثل HSIL یا HPV16+)، بررسی مجدد اسلایدها، کولپوسکوپی مجدد یا اقدام تشخیصی توسط پزشک لازم است.'
        : 'پایش با تکرار تست HPV/Co-test معمولاً ۱ سال بعد.';
  } else if (biopsy === 'inflammation') {
    title = 'تغییرات التهابی / متاپلازی خوش‌خیم';
    termDesc = 'یافته‌هایی مانند Cervicitis مزمن یا Squamous Metaplasia اغلب پاسخ طبیعی یا التهابی دهانه رحم هستند و ضایعه سرطانی نیستند.';
    severity = 'info';
    management =
      priorSeverity === 'high'
        ? 'پیگیری دقیق‌تر به دلیل تست قبلی پرخطر لازم است.'
        : 'در صورت وجود علائم عفونت، درمان مناسب و پیگیری روتین طبق تست قبلی.';
  } else if (biopsy === 'cin1') {
    title = 'CIN 1 (ضایعه درجه پایین / LSIL بافتی)';
    termDesc = 'تغییرات خفیف در یک‌سوم پایینی اپیتلیوم دهانه رحم؛ معمولاً بازتاب عفونت گذرای HPV است و در اکثر موارد خودبه‌خود برطرف می‌شود.';
    severity = 'warning';
    management =
      priorSeverity === 'low'
        ? 'درمان تهاجمی لازم نیست؛ تحت نظر با تکرار HPV/Co-test پس از ۱ سال (طبق ASCCP 2019).'
        : 'چون تست قبلی پرخطر (ASC-H/HSIL) بوده است، پیگیری دقیق‌تر، مرور پاتولوژی یا تکرار تست در فواصل کوتاه‌تر و بررسی ناحیه تبدیل توصیه می‌شود.';
  } else if (biopsy === 'cin2') {
    title = 'CIN 2 (ضایعه درجه متوسط / HSIL بافتی)';
    termDesc = 'تغییرات غیرطبیعی تا دوسوم ضخامت اپیتلیوم؛ پتانسیل پیشرفت بالاتر از CIN 1 دارد اما در برخی افراد جوان می‌تواند پسروی کند.';
    severity = 'elevated';
    management =
      fertility === 'pregnant'
        ? 'در بارداری درمان جراحی به‌تعویق می‌افتد و فقط پایش کولپوسکوپی دوره‌ای و ارزیابی پس از زایمان انجام می‌شود.'
        : fertility === 'young_desire'
          ? 'در افراد <۲۵ سال یا دارای اولویت بارداری آینده، پس از ارزیابی کامل ناحیه تبدیل، پایش نزدیک (Observation) در موارد منتخب قابل بحث است.'
          : 'درمان (برداشتن بافت با LEEP/Conization یا ابلیشن در شرایط واجد معیار) معمولاً توصیه می‌شود.';
  } else if (biopsy === 'cin3') {
    title = 'CIN 3 (ضایعه پیش‌سرطانی درجه بالا / HSIL)';
    termDesc = 'درگیری تمام ضخامت اپیتلیوم بدون تهاجم به بافت عمقی (مشابه CIS)؛ در صورت عدم درمان خطر قابل‌توجه تبدیل به سرطان دارد.';
    severity = 'critical';
    management =
      fertility === 'pregnant'
        ? 'پایش دقیق توسط متخصص انکولوژی زنان و درمان قطعی پس از زایمان (به‌شرط رد سرطان تهاجمی).'
        : 'درمان با روش اکسیزیونال (LEEP یا Cone Biopsy) جهت حذف کامل ضایعه و بررسی حاشیه بافتی استاندارد طلایی است.';
  } else if (biopsy === 'ais') {
    title = 'AIS (آدنوکارسینوم درجا — منشأ غددی)';
    termDesc = 'ضایعه پیش‌سرطانی جدی سلول‌های غددی کانال دهانه رحم.';
    severity = 'critical';
    management = 'اکسیزیون تشخیصی (Cold-knife cone) جهت رد تهاجم و مدیریت تخصصی انکولوژی زنان؛ هیسترکتومی پس از تکمیل فرزندآوری.';
  } else {
    title = 'کارسینوم تهاجمی دهانه رحم';
    termDesc = 'عبور سلول‌های بدخیم از غشای پایه به بافت‌های زیرین.';
    severity = 'critical';
    management = 'ارجاع فوری به تیم فوق‌تخصص انکولوژی زنان جهت مرحله‌بندی و شروع درمان استاندارد.';
  }

  const summary = `کولپوسکوپی/بیوپسی | پاتولوژی: ${title} | نوع ناحیه تبدیل: TZ Type ${tzType} | تست قبلی: ${priorSeverity === 'high' ? 'پرخطر' : 'کم‌خطر'} | مدیریت: ${management}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>داده‌های گزارش کولپوسکوپی و پاتولوژی</InputSectionTitle>
          <SelectField
            label="نتیجه بیوپسی (Histopathology)"
            value={biopsy}
            onChange={setBiopsy}
            options={[
              { value: 'negative', label: 'منفی / بافت طبیعی (Negative)' },
              { value: 'inflammation', label: 'التهاب / متاپلازی (Cervicitis / Metaplasia)' },
              { value: 'cin1', label: 'CIN 1 (LSIL بافتی)' },
              { value: 'cin2', label: 'CIN 2 (HSIL بافتی)' },
              { value: 'cin3', label: 'CIN 3 (HSIL / CIS)' },
              { value: 'ais', label: 'AIS (آدنوکارسینوم درجا)' },
              { value: 'invasive', label: 'کارسینوم تهاجمی (Invasive Carcinoma)' },
            ]}
          />
          <SegmentedControl
            label="شدت نتیجه پاپ / HPV قبلی"
            columns={2}
            value={priorSeverity}
            onChange={setPriorSeverity}
            options={[
              { value: 'low', label: 'NILM / ASC-US / LSIL' },
              { value: 'high', label: 'ASC-H / HSIL / HPV 16+' },
            ]}
          />
          <SegmentedControl
            label="نوع ناحیه تبدیل (Transformation Zone)"
            columns={3}
            value={tzType}
            onChange={setTzType}
            options={[
              { value: '1', label: 'Type 1 (کامل)' },
              { value: '2', label: 'Type 2' },
              { value: '3', label: 'Type 3 (ناقص)' },
            ]}
          />
          <SegmentedControl
            label="وضعیت بارداری / فرزندآوری"
            columns={3}
            value={fertility}
            onChange={setFertility}
            options={[
              { value: 'standard', label: 'عادی' },
              { value: 'young_desire', label: 'قصد بارداری / <25' },
              { value: 'pregnant', label: 'باردار' },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="رمزگشایی نتیجه بیوپسی دهانه رحم"
            value={biopsy.toUpperCase()}
            classification={title}
            severity={severity}
            subtitle={termDesc}
          />

          <FormulaCard
            reference="ASCCP 2019 Risk-Based Management & IARC Colposcopy Atlas"
            steps={[
              {
                label: 'معنای ناحیه تبدیل (TZ Type ' + tzType + ')',
                equation:
                  tzType === '1'
                    ? 'TZ Type 1: Entirely ectocervical & fully visible (کولپوسکوپی رضایت‌بخش)'
                    : tzType === '2'
                      ? 'TZ Type 2: Partially endocervical, upper limit fully visible'
                      : 'TZ Type 3: Endocervical component not fully visible (نیازمند ارزیابی دقیق‌تر کانال)',
              },
            ]}
          />

          <InterpretationPanel
            title="مدیریت بالینی همسو با ASCCP 2019"
            points={[
              management,
              tzType === '3'
                ? 'در TZ Type 3 به دلیل دیده‌نشدن کامل حد فوقانی ناحیه تبدیل، در موارد ناسازگار یا پرخطر ممکن است نمونه‌برداری داخل کانال (ECC) یا روش اکسیزیونال لازم شود.'
                : 'پاسخ کامل به درمان و پیگیری با تست HPV پس از ۶ ماه در ضایعات درمان‌شده HSIL نقش اصلی را در پیشگیری از عود دارد.',
              'برای تصمیم‌گیری نهایی، سن دقیق، سابقه ۲ تا ۳ تست اخیر و گزارش کامل کلمه به کلمه پاتولوژی باید توسط متخصص زنان بررسی شود.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'colposcopy-biopsy',
                toolTitle: 'خوانش جواب کولپوسکوپی/بیوپسی',
                primaryValue: biopsy.toUpperCase(),
                classification: title,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setBiopsy('cin1');
              setPriorSeverity('low');
              setTzType('1');
              setFertility('standard');
            }}
          />
        </>
      }
    />
  );
}

// 16. سونوگرافی تخمدان (PCOS 2023)
export function PcosUltrasoundTool({ onSaveHistory }: ToolProps) {
  const [probe, setProbe] = useState<'high' | 'low'>('high');
  const [rl, setRl] = useState('3.6');
  const [rw, setRw] = useState('2.8');
  const [rh, setRh] = useState('2.1');
  const [rFnpo, setRFnpo] = useState('22');

  const [ll, setLl] = useState('3.4');
  const [lw, setLw] = useState('2.6');
  const [lh, setLh] = useState('1.9');
  const [lFnpo, setLFnpo] = useState('16');

  const [ovulDys, setOvulDys] = useState(true);
  const [hyperAndro, setHyperAndro] = useState(false);
  const [dominantCyst, setDominantCyst] = useState(false);

  const volR = calcOvarianVolumeMl(parseFloat(rl) || 0, parseFloat(rw) || 0, parseFloat(rh) || 0);
  const volL = calcOvarianVolumeMl(parseFloat(ll) || 0, parseFloat(lw) || 0, parseFloat(lh) || 0);
  const fnpoR = parseFloat(rFnpo) || 0;
  const fnpoL = parseFloat(lFnpo) || 0;
  const fnpoCutoff = probe === 'high' ? 20 : 10;

  const rightPcom = !dominantCyst && (volR >= 10 || fnpoR >= fnpoCutoff);
  const leftPcom = !dominantCyst && (volL >= 10 || fnpoL >= fnpoCutoff);
  const hasPcom = rightPcom || leftPcom;

  const criteriaCount = (ovulDys ? 1 : 0) + (hyperAndro ? 1 : 0) + (hasPcom ? 1 : 0);
  const meetsPcos = criteriaCount >= 2;

  let status = 'نمای سونوگرافی بدون معیار PCOM';
  let severity: ClinicalSeverity = 'normal';
  if (dominantCyst) {
    status = 'ارزیابی PCOM غیرقطعی (فولیکول غالب/کیست ≥ 10mm)';
    severity = 'info';
  } else if (meetsPcos) {
    status = `معیار PCOM مثبت · احراز ${criteriaCount} از ۳ معیار تشخیصی PCOS`;
    severity = 'warning';
  } else if (hasPcom) {
    status = 'مورفولوژی پلی‌کیستیک (PCOM) در سونوگرافی مثبت — به‌تنهایی کافی نیست';
    severity = 'info';
  }

  const summary = `PCOS 2023 | حجم راست: ${formatNum(volR, 1)} mL (${fnpoR} فولیکول) | حجم چپ: ${formatNum(volL, 1)} mL (${fnpoL} فولیکول) | معیار PCOM: ${hasPcom ? 'مثبت' : 'منفی'} | معیارهای کل PCOS: ${criteriaCount}/3`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>تنظیمات پروب سونوگرافی</InputSectionTitle>
          <SegmentedControl
            columns={2}
            value={probe}
            onChange={setProbe}
            options={[
              { value: 'high', label: 'واژینال ≥8MHz (FNPO ≥20)' },
              { value: 'low', label: 'قدیمی/شکمی (FNPS ≥10)' },
            ]}
          />

          <InputSectionTitle>تخمدان راست (ابعاد cm و تعداد فولیکول)</InputSectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumberField label="طول" value={rl} onChange={setRl} unit="cm" step="0.1" />
            <NumberField label="عرض" value={rw} onChange={setRw} unit="cm" step="0.1" />
            <NumberField label="ضخامت" value={rh} onChange={setRh} unit="cm" step="0.1" />
            <NumberField label="فولیکول" value={rFnpo} onChange={setRFnpo} unit="عدد" step="1" />
          </div>

          <InputSectionTitle>تخمدان چپ (ابعاد cm و تعداد فولیکول)</InputSectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumberField label="طول" value={ll} onChange={setLl} unit="cm" step="0.1" />
            <NumberField label="عرض" value={lw} onChange={setLw} unit="cm" step="0.1" />
            <NumberField label="ضخامت" value={lh} onChange={setLh} unit="cm" step="0.1" />
            <NumberField label="فولیکول" value={lFnpo} onChange={setLFnpo} unit="عدد" step="1" />
          </div>

          <InputSectionTitle>سایر معیارهای بالینی PCOS (۲۰۲۳)</InputSectionTitle>
          <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={ovulDys}
                onChange={(e) => setOvulDys(e.target.checked)}
                className="h-4 w-4 accent-[#0D7377]"
              />
              <span>اختلال تخمک‌گذاری / قاعدگی نامنظم (کمتر از ۲۱ یا بیشتر از ۳۵ روز)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={hyperAndro}
                onChange={(e) => setHyperAndro(e.target.checked)}
                className="h-4 w-4 accent-[#0D7377]"
              />
              <span>هایپرآندروژنیسم بالینی (پرمویی/آکنه شدید) یا آزمایشگاهی</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={dominantCyst}
                onChange={(e) => setDominantCyst(e.target.checked)}
                className="h-4 w-4 accent-[#0D7377]"
              />
              <span>وجود فولیکول غالب ≥ ۱۰mm، جسم زرد یا کیست ساده در تخمدان</span>
            </label>
          </div>
        </>
      }
      results={
        <>
          <ResultHero
            label="ارزیابی سونوگرافی و معیارهای PCOS 2023"
            value={`${criteriaCount} / 3`}
            unit="معیار"
            classification={status}
            severity={severity}
            subtitle="طبق راهنمای بین‌المللی ۲۰۲۳، وجود حداقل ۲ معیار از ۳ معیار (پس از رد سایر علل هورمونی) برای تشخیص PCOS در بزرگسالان لازم است."
            secondaryMetrics={[
              { label: 'حجم راست', value: formatNum(volR, 1), unit: 'mL' },
              { label: 'حجم چپ', value: formatNum(volL, 1), unit: 'mL' },
              { label: 'معیار سونوگرافی', value: dominantCyst ? 'غیرقطعی' : hasPcom ? 'مثبت' : 'منفی' },
            ]}
          />

          <FormulaCard
            reference="International Evidence-Based Guideline for PCOS (2023)"
            steps={[
              {
                label: 'فرمول حجم بیضی‌گون تخمدان (آستانه ≥ 10 mL)',
                equation: `V_R = 0.523 × ${rl} × ${rw} × ${rh} = ${formatNum(volR, 2)} mL  |  V_L = 0.523 × ${ll} × ${lw} × ${lh} = ${formatNum(volL, 2)} mL`,
                detail: `آستانه تعداد فولیکول (2–9 mm): ≥ ${fnpoCutoff} · داشتن PCOM حتی فقط در یک تخمدان معیار سونوگرافی را مثبت می‌کند.`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              'در راهنمای ۲۰۲۳، در نوجوانان (کمتر از ۸ سال پس از اولین قاعدگی)، انجام سونوگرافی برای تشخیص PCOS توصیه نمی‌شود زیرا نمای چندفولیکولی در این سن طبیعی است.',
              'برای تشخیص نهایی PCOS، باید اختلالات مشابه‌ساز مانند تیروئید، پرولاکتین بالا، هیپرپلازی مادرزادی آدرنال و نارسایی زودرس تخمدان رد شوند.',
              'اگر بیمار هم‌زمان اختلال قاعدگی و هایپرآندروژنیسم داشته باشد، حتی بدون نیاز به سونوگرافی معیار تشخیصی کامل است.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'pcos-ultrasound',
                toolTitle: 'سونوگرافی تخمدان (PCOS)',
                primaryValue: `${criteriaCount}/3`,
                classification: hasPcom ? 'PCOM مثبت' : 'PCOM منفی',
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setRl('3.6'); setRw('2.8'); setRh('2.1'); setRFnpo('22');
              setLl('3.4'); setLw('2.6'); setLh('1.9'); setLFnpo('16');
              setDominantCyst(false);
            }}
          />
        </>
      }
    />
  );
}

// 17. تفسیر استرادیول (E2)
type E2Phase = 'follicular' | 'ovulatory' | 'luteal' | 'postmenopausal' | 'male';

const E2_REFS: Record<E2Phase, { label: string; low: number; high: number; note: string }> = {
  follicular: {
    label: 'فاز فولیکولار اولیه (روز ۲ تا ۵ سیکل)',
    low: 27,
    high: 123,
    note: 'در بررسی ذخیره تخمدان (روز ۳ سیکل)، مقادیر زیر حدود 60–80 pg/mL معمولاً مطلوب‌تر هستند تا FSH به‌طور کاذب سرکوب نشود.',
  },
  ovulatory: {
    label: 'اوج پیش از تخمک‌گذاری (Mid-cycle)',
    low: 95,
    high: 433,
    note: 'پیش از جهش LH و تخمک‌گذاری، سطح استرادیول به اوج خود می‌رسد.',
  },
  luteal: {
    label: 'فاز لوتئال (پس از تخمک‌گذاری)',
    low: 49,
    high: 291,
    note: 'جسم زرد علاوه بر پروژسترون، مقادیر متوسطی استرادیول ترشح می‌کند.',
  },
  postmenopausal: {
    label: 'یائسگی (بدون هورمون‌درمانی)',
    low: 0,
    high: 30,
    note: 'در یائسگی سطح استرادیول به‌شدت کاهش می‌یابد و معمولاً کمتر از 10 تا 30 pg/mL است.',
  },
  male: {
    label: 'مرد بالغ',
    low: 10,
    high: 40,
    note: 'استرادیول در مردان از تبدیل تستوسترون ساخته می‌شود و در سلامت استخوان و لیبیدو نقش دارد.',
  },
};

export function EstradiolE2Tool({ onSaveHistory }: ToolProps) {
  const [phase, setPhase] = useState<E2Phase>('follicular');
  const [val, setVal] = useState('52');
  const [unit, setUnit] = useState<'pg/mL' | 'pmol/L'>('pg/mL');

  const raw = parseFloat(val) || 0;
  const pgMl = unit === 'pg/mL' ? raw : e2PmolLToPgMl(raw);
  const pmolL = e2PgMlToPmolL(pgMl);
  const ref = E2_REFS[phase];

  let status = 'در محدوده مرجع انتخاب‌شده';
  let severity: ClinicalSeverity = 'normal';
  if (pgMl < ref.low) {
    status = 'پایین‌تر از محدوده مرجع';
    severity = 'warning';
  } else if (pgMl > ref.high) {
    status = 'بالاتر از محدوده مرجع';
    severity = 'elevated';
  }

  const summary = `استرادیول (E2) در ${ref.label}: ${formatNum(pgMl, 1)} pg/mL (${formatNum(pmolL, 0)} pmol/L) | نتیجه: ${status}`;

  return (
    <ConsoleLayout
      inputs={
        <>
          <InputSectionTitle>فاز سیکل و مقدار آزمایش</InputSectionTitle>
          <SelectField
            label="وضعیت یا فاز سیکل قاعدگی"
            value={phase}
            onChange={setPhase}
            options={(Object.keys(E2_REFS) as E2Phase[]).map((k) => ({
              value: k,
              label: E2_REFS[k].label,
            }))}
          />
          <NumberField
            label="مقدار استرادیول (E2)"
            value={val}
            onChange={setVal}
            units={[
              { value: 'pg/mL', label: 'pg/mL' },
              { value: 'pmol/L', label: 'pmol/L' },
            ]}
            selectedUnit={unit}
            onUnitChange={(u) => {
              const next = u as 'pg/mL' | 'pmol/L';
              if (next !== unit && raw > 0) {
                setVal(
                  next === 'pmol/L'
                    ? formatNum(e2PgMlToPmolL(raw), 0)
                    : formatNum(e2PmolLToPgMl(raw), 1)
                );
              }
              setUnit(next);
            }}
          />
          <PresetBar
            presets={[
              { label: 'روز ۳ سیکل (52)', onClick: () => { setPhase('follicular'); setUnit('pg/mL'); setVal('52'); } },
              { label: 'اوج تخمک‌گذاری (280)', onClick: () => { setPhase('ovulatory'); setUnit('pg/mL'); setVal('280'); } },
              { label: 'یائسگی (14)', onClick: () => { setPhase('postmenopausal'); setUnit('pg/mL'); setVal('14'); } },
            ]}
          />
        </>
      }
      results={
        <>
          <ResultHero
            label="تفسیر هورمون استرادیول (E2)"
            value={formatNum(pgMl, 1)}
            unit="pg/mL"
            classification={status}
            severity={severity}
            subtitle={`بازه مرجع ${ref.label}: ${ref.low} تا ${ref.high} pg/mL`}
            secondaryMetrics={[
              { label: 'معادل pmol/L', value: formatNum(pmolL, 0), unit: 'pmol/L' },
              { label: 'کف مرجع', value: `${ref.low}`, unit: 'pg/mL' },
              { label: 'سقف مرجع', value: `${ref.high}`, unit: 'pg/mL' },
            ]}
          />

          {phase !== 'male' && phase !== 'postmenopausal' ? (
            <EstradiolCurveSVG e2PgMl={pgMl} phase={ref.label} />
          ) : (
            <RangeScaleSVG
              title={`مقیاس استرادیول (${ref.label})`}
              value={pgMl}
              min={0}
              max={Math.max(80, Math.ceil(pgMl + 15))}
              unit="pg/mL"
              zones={[
                { label: 'پایین', min: 0, max: Math.max(0.1, ref.low), severity: 'warning' },
                { label: 'محدوده مرجع', min: Math.max(0.1, ref.low), max: ref.high, severity: 'normal' },
                { label: 'بالا', min: ref.high, max: Math.max(80, Math.ceil(pgMl + 15)), severity: 'elevated' },
              ]}
            />
          )}

          <FormulaCard
            reference="University of Michigan & Mayo Clinic Laboratories"
            steps={[
              {
                label: 'رابطه تبدیل واحد استرادیول',
                equation: `E2 (pmol/L) = E2 (pg/mL) × 3.6713 = ${formatNum(pmolL, 1)} pmol/L`,
              },
            ]}
          />

          <InterpretationPanel
            points={[
              ref.note,
              'استرادیول بدون دانستن روز دقیق سیکل قاعدگی، مصرف داروهای هورمونی (مثل قرص ضدبارداری/لتروزول) و سطح FSH/LH تفسیر دقیقی نخواهد داشت.',
              'بازه‌های عددی میان کیت‌های آزمایشگاهی کمی متفاوت هستند؛ لذا مقایسه نهایی با رنج چاپ‌شده برگه آزمایشگاه ضروری است.',
            ]}
            summaryText={summary}
            onSave={() =>
              onSaveHistory({
                toolId: 'estradiol-e2',
                toolTitle: 'تفسیر استرادیول (E2)',
                primaryValue: formatNum(pgMl, 1),
                primaryUnit: 'pg/mL',
                classification: status,
                severity,
                summaryText: summary,
              })
            }
            onReset={() => {
              setPhase('follicular');
              setVal('52');
              setUnit('pg/mL');
            }}
          />
        </>
      }
    />
  );
}
