# مِدسِنج (MedSanj) — سامانه جامع محاسبه‌گرها و مفسرهای بالینی

**مِدسِنج** یک وب‌اپلیکیشن تخصصی فارسی (راست‌به‌چپ) شامل **۲۰ ابزار محاسباتی و تفسیری پزشکی** است که با تمرکز بر دقت ریاضی، تبدیل خودکار واحدهای آزمایشگاهی، مقیاس‌های بصری کالیبره‌شده و استناد به راهنماهای بالینی معتبر بین‌المللی طراحی و پیاده‌سازی شده است.

> **سلب مسئولیت پزشکی:** این نرم‌افزار صرفاً با هدف آموزش، مرجع سریع علمی و کمک‌تصمیمی بالینی توسعه یافته است و خروجی آن جایگزین معاینه، تاریخچه پزشکی و تشخیص نهایی پزشک معالج نیست.

---

## ویژگی‌های کلیدی نرم‌افزار

- **پوشش جامع ۲۰ ابزار بالینی** دسته‌بندی‌شده در ۵ حوزه تخصصی (کلیه و ادرار، کبد و متابولیسم، خون و تیروئید، زنان و هورمون‌ها، سن زیستی و سلامت روان)
- **تبدیل خودکار واحدهای آزمایشگاهی** (مانند `mg/dL` ↔ `µmol/L`، `g/dL` ↔ `g/L`، `mg/dL` ↔ `mmol/L`، `mg/dL` ↔ `mg/L`، `pg/mL` ↔ `pmol/L`، `BUN` ↔ `Urea` و پلاکت `×10⁹/L` ↔ `cells/µL`)
- **نمایش گام‌به‌گام فرمول و مقادیر جایگذاری‌شده** برای شفافیت کامل محاسبات
- **تجسم بصری نتایج** شامل خط‌کش‌های کالیبره‌شده (SVG Range Scales)، نمودار ۲۸ روزه چرخه استرادیول و طرح شماتیک میکروسکوپی ۸ نوع سیلندر ادراری (Cast)
- **سیستم دسته‌بندی غیرمتکی بر رنگ** (همراهی برچسب متنی و آیکون با رنگ وضعیت جهت دسترس‌پذیری)
- **حالت روشن و تیره (Light / Dark Mode)** و بهینه‌سازی برای چاپ (`Print CSS`)
- **کپی خلاصه نتیجه و سوابق محاسبات محلی** (ذخیره در `localStorage` مرورگر کاربر، بدون ارسال اطلاعات پزشکی به سرور)
- **جستجوی زنده** در نوار کناری و نمای فهرست جامع ابزارها

---

## جزئیات عملکردی، اساس محاسباتی و رفرنس‌های علمی ۲۰ ابزار

### ۱. کلیه و ادرار (`RenalTools.tsx`)

#### ۱.۱. محاسبه کلیرانس کراتینین و eGFR
- **روش‌های پیاده‌سازی‌شده:**
  1. **معادله CKD-EPI 2021 (بدون ضریب نژاد):**
     $$\text{eGFR} = 142 \times \min\left(\frac{SCr}{\kappa}, 1\right)^{\alpha} \times \max\left(\frac{SCr}{\kappa}, 1\right)^{-1.200} \times 0.9938^{\text{Age}} \times [1.012 \text{ در زنان}]$$
     - برای **زنان:** $\kappa = 0.7$، $\alpha = -0.241$
     - برای **مردان:** $\kappa = 0.9$، $\alpha = -0.302$
  2. **فرمول Cockcroft-Gault (1976):**
     $$\text{CrCl (mL/min)} = \frac{(140 - \text{Age}) \times \text{Weight (kg)}}{72 \times SCr\text{ (mg/dL)}} \times [0.85 \text{ در زنان}]$$
     - همچنین مقدار تعدیل‌شده با سطح بدن (**Mosteller BSA**) در صورت وارد کردن قد محاسبه می‌شود: $\text{BSA} = \sqrt{\frac{\text{Weight} \times \text{Height}}{3600}}$.
  3. **روش ادرار ۲۴ ساعته:**
     $$\text{CrCl} = \frac{U_{Cr}\text{ (mg/dL)} \times V_{\text{urine (mL)}}}{P_{Cr}\text{ (mg/dL)} \times (\text{Duration Hours} \times 60)}$$
- **مرحله‌بندی KDIGO:** `G1 (≥90)`، `G2 (60–89)`، `G3a (45–59)`، `G3b (30–44)`، `G4 (15–29)`، `G5 (<15)`.
- **رفرنس‌ها:**
  - Inker LA et al. *New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race.* N Engl J Med. 2021;385:1737–1749.
  - Cockcroft DW, Gault MH. *Prediction of creatinine clearance from serum creatinine.* Nephron. 1976;16(1):31–41.
  - National Kidney Foundation (NKF) & KDIGO Clinical Practice Guideline for CKD.

#### ۱.۲. بررسی عدد کراتینین خون
- **اساس ارزیابی:** مقایسه کراتینین سرم با بازه مرجع متناسب با جنسیت (مردان: `0.7–1.3 mg/dL`، زنان: `0.6–1.1 mg/dL`) با تبدیل دوطرفه `µmol/L = mg/dL × 88.42` و محاسبه هم‌زمان `eGFR (CKD-EPI 2021)` و مرحله `KDIGO`.
- **رفرنس:** National Kidney Foundation (NKF).

#### ۱.۳. تفسیر Cast در آزمایش ادرار
- **اساس ارزیابی:** اطلس تشخیصی ۸ نوع سیلندر ادراری همراه با تصویرسازی میکروسکوپی شماتیک، ترکیب ساختاری، ارتباط فراوانی (`LPF`) و هم‌زمانی با پروتئینوری:
  - `Hyaline`، `Granular / Muddy Brown`، `RBC Cast`، `WBC Cast`، `Waxy`، `Fatty / Oval Fat Bodies`، `Renal Tubular Epithelial (RTE)` و `Broad Cast`.
- **رفرنس:** Queremel Milani DA, Jialal I. *Urinalysis.* StatPearls Publishing (NCBI Bookshelf).

#### ۱.۴. کراتینین و اوره در بارداری
- **اساس ارزیابی:** لحاظ کردن افزایش فیزیولوژیک ۴۰–۵۰ درصدی GFR در بارداری با بازه‌های اختصاصی هر سه‌ماهه:
  - **سه‌ماهه اول:** `SCr: 0.4–0.7 mg/dL` (حد هشدار `>0.87`) · `BUN: 7–12 mg/dL`
  - **سه‌ماهه دوم:** `SCr: 0.4–0.8 mg/dL` (حد هشدار `>0.87`) · `BUN: 3–13 mg/dL`
  - **سه‌ماهه سوم:** `SCr: 0.4–0.9 mg/dL` (حد هشدار `>0.92`) · `BUN: 3–11 mg/dL`
- **تبدیل واحدها:** `Urea (mg/dL) = BUN × 2.1428` و `BUN (mg/dL) = Urea (mmol/L) × 2.801`. محاسبه نسبت `BUN/Cr` نیز ارائه می‌شود.
- **رفرنس‌ها:**
  - AKID UK Study (Pregnancy Creatinine Centiles & Alert Thresholds ~77 µmol/L).
  - Perinatology.com — Normal Laboratory Values in Pregnancy.

---

### ۲. کبد و متابولیسم (`LiverMetabolicTools.tsx`)

#### ۲.۱. محاسبه‌گر FIB-4 کبد چرب
- **فرمول محاسبه:**
  $$\text{FIB-4} = \frac{\text{Age (years)} \times \text{AST (U/L)}}{\text{Platelets (}10^9\text{/L)} \times \sqrt{\text{ALT (U/L)}}}$$
- **آستانه‌های خطر:**
  - سن ۳۵–۶۵ سال: `< 1.30` (خطر پایین)، `1.30–2.67` (بینابینی)، `> 2.67` (خطر بالای فیبروز پیشرفته).
  - سن ≥ ۶۵ سال: آستانه پایین تعدیل‌شده `2.0`.
- **رفرنس‌ها:**
  - Sterling RK et al. *Development of a simple noninvasive index to predict significant fibrosis in patients with HIV/HCV coinfection.* Hepatology. 2006;43(6):1317–1325.
  - McPherson S et al. (2017) & ACG Clinical Guideline (2017) / AASLD MASLD Guidance.

#### ۲.۲. بررسی عدد AST و ALT
- **اساس محاسباتی:**
  - نسبت **De Ritis Ratio**: $\frac{\text{AST}}{\text{ALT}}$ (`< 1` کلاسیک کبد چرب/ویرال، `1–2` پیشرفت فیبروز/مزمن، `≥ 2` مطرح‌کننده آسیب الکلی در شرایط AST < 500).
  - سقف واقعی پیش‌فرض (قابل ویرایش مطابق برگه آزمایشگاه): مردان `ALT ≤ 33 U/L` و `AST ≤ 35 U/L`؛ زنان `ALT ≤ 25 U/L` و `AST ≤ 31 U/L`.
  - شدت افزایش نسبت به ULN: مرزی (`<2×`)، خفیف (`2–5×`)، متوسط تا شدید (`5–15×`) و شدید (`>15×`).
- **رفرنس:** Kwo PY, Cohen SM, Lim JK. *ACG Clinical Guideline: Evaluation of Abnormal Liver Chemistries.* Am J Gastroenterol. 2017;112(1):18–35.

#### ۲.۳. محاسبه BMI و توده بدنی
- **فرمول‌ها:**
  - $\text{BMI} = \frac{\text{Weight (kg)}}{\text{Height (m)}^2}$
  - شاخص پوندرال: $\text{PI} = \frac{\text{Weight (kg)}}{\text{Height (m)}^3}$
  - سطح بدن (Mosteller) و بازه وزن سالم (`18.5 × h²` تا `24.9 × h²`).
- **رفرنس:** World Health Organization (WHO) International Classification of BMI.

#### ۲.۴. محاسبه کالری روزانه (BMR و TDEE)
- **معادله اصلی — Mifflin-St Jeor (1990):**
  - مردان: $10W + 6.25H - 5A + 5$
  - زنان: $10W + 6.25H - 5A - 161$
- **معادله مقایسه‌ای — Revised Harris-Benedict (Roza & Shizgal, 1984):**
  - مردان: $88.362 + 13.397W + 4.799H - 5.677A$
  - زنان: $447.593 + 9.247W + 3.098H - 4.330A$
- **ضرایب فعالیت (TDEE = BMR × Factor):** کم‌تحرک `1.2`، سبک `1.375`، متوسط `1.55`، زیاد `1.725`، بسیار زیاد `1.9`.
- **رفرنس‌ها:** Mifflin MD et al. *Am J Clin Nutr.* 1990;51(2):241–247 · Roza AM, Shizgal HM. *Am J Clin Nutr.* 1984;40(1):168–182.

#### ۲.۵. محاسبه وزن ایده‌آل (IBW)
- **چهار فرمول کلاسیک بر اساس اینچ بالای ۵ فوت (`152.4 cm`):**
  - **Devine (1974):** مرد `50.0 + 2.3 × in` | زن `45.5 + 2.3 × in`
  - **Robinson (1983):** مرد `52.0 + 1.9 × in` | زن `49.0 + 1.7 × in`
  - **Miller (1983):** مرد `56.2 + 1.41 × in` | زن `53.1 + 1.36 × in`
  - **Hamwi (1964):** مرد `48.0 + 2.7 × in` | زن `45.5 + 2.2 × in`
- **تعدیل استخوان‌بندی:** ریز `-10%`، متوسط `0%`، درشت `+10%`.
- **رفرنس‌ها:** Devine BJ (1974)، Robinson JD et al. (1983)، Miller DR et al. (1983)، Hamwi GJ (1964) و WHO BMI.

#### ۲.۶. محاسبه آب موردنیاز بدن
- **فرمول برآوردی:**
  $$\text{Total (mL)} = (\text{Weight} \times 33) + \left(\frac{\text{Exercise Min}}{30} \times 350\right) + \text{Climate (+15\%)} + \text{Pregnancy (+300)} / \text{Lactation (+700)}$$
- نمایش سهم حدود ۲۰٪ تأمین از طریق مواد غذایی و ۸۰٪ نوشیدنی مستقیم.
- **رفرنس:** EFSA / NASEM Clinical Hydration Estimates.

---

### ۳. خون و تیروئید (`BloodEndocrineTools.tsx`)

#### ۳.۱. بررسی عدد هموگلوبین (Hb)
- **اساس ارزیابی:** آستانه‌های به‌روزشده کم‌خونی بر اساس سن، جنسیت و سه‌ماهه بارداری (تبدیل `g/L = g/dL × 10`):
  - مرد بالغ (≥ ۱۵ سال): `< 13.0 g/dL` (خفیف `11.0–12.9`، متوسط `8.0–10.9`، شدید `< 8.0`)
  - زن غیرباردار (≥ ۱۵ سال): `< 12.0 g/dL`
  - بارداری (WHO 2024): سه‌ماهه ۱ `< 11.0`، سه‌ماهه ۲ `< 10.5`، سه‌ماهه ۳ `< 11.0`
  - کودکان: ۶–۲۳ ماه `< 10.5`، ۲۴–۵۹ ماه `< 11.0`، ۵–۱۱ سال `< 11.5`، ۱۲–۱۴ سال `< 12.0`
- **تعدیل ارتفاع از سطح دریا (WHO):** از `0.2 g/dL` (ارتفاع ۱۰۰۰–۱۴۹۹ متر) تا `4.5 g/dL` (ارتفاع ≥ ۴۵۰۰ متر).
- **رفرنس:** World Health Organization (WHO). *Guideline on Haemoglobin Cutoffs to Define Anaemia in Individuals and Populations.* 2024.

#### ۳.۲. بررسی عدد فریتین (ذخایر آهن)
- **آستانه‌های WHO 2020 (`µg/L` یا `ng/mL`):**
  - کودک زیر ۵ سال: `< 12` (با التهاب `< 30`)
  - ۵ سال به بالا و بزرگسالان: `< 15` (با التهاب `< 70`)
  - بارداری (سه‌ماهه اول): `< 15`
  - خطر اضافه بار آهن در بزرگسالان سالم: مردان `> 200`، زنان `> 150`
- **رفرنس:** World Health Organization (WHO). *Guideline on Use of Ferritin Concentrations to Assess Iron Status in Individuals and Populations.* 2020.

#### ۳.۳. بررسی عدد پتاسیم خون (K⁺)
- **دسته‌بندی شدت (`mmol/L` یا `mEq/L`):**
  - **هایپوکالمی:** شدید `< 2.5` · متوسط `2.5–2.9` · خفیف `3.0–3.4`
  - **طبیعی:** `3.5–5.0`
  - **هایپرکالمی:** مرزی `5.1–5.4` · خفیف `5.5–5.9` · متوسط `6.0–6.4` · شدید `≥ 6.5`
- همراه با گزینه بیمار دیالیزی و یادآوری رد پتاسیم بالای کاذب (همولیز).
- **رفرنس:** UK Kidney Association (UKKA 2026) Clinical Practice Guideline & NHS Hyperkalaemia/Hypokalaemia Guidance.

#### ۳.۴. بررسی عدد TSH و تیروئید
- **اساس ارزیابی:** ماتریس تفسیر هم‌زمان `TSH`، `Free T4` (بازه مرجع `0.8–1.8 ng/dL`) و `Free T3` (بازه مرجع `2.3–4.2 pg/mL`) با قابلیت تغییر بازه آزمایشگاه و اعمال بازه سه‌ماهه بارداری (`T1: 0.1–2.5`، `T2: 0.2–3.0`، `T3: 0.3–3.0 mIU/L`).
- شناسایی الگوهای `Euthyroid`، کم‌کاری آشکار/تحت‌بالینی، پرکاری آشکار/تحت‌بالینی، `T3 Toxicosis`، الگوی مشکوک به کم‌کاری مرکزی و تداخل‌های نادر.
- **رفرنس:** MedlinePlus (Thyroid Function Tests) & American Thyroid Association (ATA) Guidance.

---

### ۴. زنان و هورمون‌ها (`GynecologyTools.tsx`)

#### ۴.۱. تفسیر آزمایش HPV و پاپ اسمیر
- **اساس ارزیابی:** ترکیب گروه سنی (`<21`، `21–24`، `25–29`، `30–65`، `>65`)، طبقه‌بندی سیتولوژی **Bethesda 2014** (`NILM`، `ASC-US`، `LSIL`، `ASC-H`، `HSIL`، `AGC`، `SCC`، `Unsatisfactory`) و ژنوتیپ **HR-HPV** (منفی، مثبت غیر ۱۶/۱۸، نامشخص، HPV 16، HPV 18).
- **رفرنس‌ها:** CDC، NCI، ACS، StatPearls و ASCCP 2019 Risk-Based Management Guidelines.

#### ۴.۲. خوانش جواب کولپوسکوپی و بیوپسی
- **اساس ارزیابی:** رمزگشایی اصطلاحات هیستوپاتولوژی (`Negative`، التهاب/متاپلازی، `CIN 1`، `CIN 2`، `CIN 3`، `AIS` و کارسینوم تهاجمی) در کنار شدت تست قبلی، نوع ناحیه تبدیل (`TZ Type 1–3`) و وضعیت بارداری یا اولویت فرزندآوری آینده.
- **رفرنس‌ها:** ASCCP 2019 Risk-Based Management Consensus Guidelines & IARC Colposcopy Atlas.

#### ۴.۳. سونوگرافی تخمدان (PCOS 2023)
- **فرمول حجم بیضی‌گون تخمدان:**
  $$V\text{ (mL)} = 0.523 \times L\text{ (cm)} \times W\text{ (cm)} \times H\text{ (cm)}$$
- **معیار PCOM (حداقل در یک تخمدان در نبود فولیکول غالب/کیست ≥ 10mm):**
  - حجم تخمدان `≥ 10 mL`
  - **یا** تعداد فولیکول (2–9 mm) با پروب واژینال با فرکانس بالا (`≥ 8 MHz`): `FNPO ≥ 20` (یا `FNPS ≥ 10` در دستگاه‌های قدیمی‌تر).
- شامل چک‌لیست ۳ معیار بالینی/سونوگرافی PCOS (نیازمند حداقل ۲ از ۳ معیار).
- **رفرنس:** Teede HJ et al. *International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome 2023.* Monash University / ESHRE / ASRM.

#### ۴.۴. تفسیر استرادیول (E2)
- **تبدیل واحد:** `pmol/L = pg/mL × 3.6713`.
- **بازه‌های مرجع (`pg/mL`):**
  - فاز فولیکولار اولیه: `27–123` · اوج پیش از تخمک‌گذاری: `95–433` · فاز لوتئال: `49–291` · یائسگی (بدون HRT): `< 30` · مرد بالغ: `10–40`.
- همراه با **نمودار SVG چرخه ۲۸ روزه** و رسم خط‌چین موقعیت مقدار واردشده.
- **رفرنس:** University of Michigan Pathology & Mayo Clinic Laboratories.

---

### ۵. سن زیستی و سلامت روان (`LongevityMentalTools.tsx`)

#### ۵.۱. محاسبه سن بدن (سن زیستی)
این ابزار شامل دو مدل مستقل علمی در قالب دو تب است:

1. **مدل PhenoAge (Levine et al., 2018):**
   بر اساس ۹ بیومارکر خون و سن تقویمی (با تبدیل خودکار واحدها به واحدهای اصلی مقاله):
   $$\begin{aligned}
   xb = &-19.9067 - 0.0336(\text{Albumin}_{\text{g/L}}) + 0.0095(\text{Cr}_{\mu\text{mol/L}}) + 0.1953(\text{Glu}_{\text{mmol/L}}) \\
   &+ 0.0954\ln(\text{CRP}_{\text{mg/dL}}) - 0.0120(\text{Lymph}_{\%}) + 0.0268(\text{MCV}_{\text{fL}}) \\
   &+ 0.3306(\text{RDW}_{\%}) + 0.00188(\text{ALP}_{\text{U/L}}) + 0.0554(\text{WBC}_{10^3/\mu\text{L}}) + 0.0804(\text{Age})
   \end{aligned}$$
   $$\gamma = 0.0076927, \quad M = 1 - \exp\!\left(-\exp(xb)\cdot\frac{\exp(120\gamma)-1}{\gamma}\right)$$
   $$\text{PhenoAge} = 141.50225 + \frac{\ln\!\big(-0.00553\ln(1 - M)\big)}{0.090165}$$
   *(ثابت `0.090165` منطبق با نسخه اصلاح‌شده/erratum و بسته رسمی `BioAge` در R است.)*
   - **رفرنس:** Levine ME et al. *An epigenetic biomarker of aging for lifespan and healthspan.* Aging (Albany NY). 2018;10(4):573–591.

2. **مدل قلبی-عروقی فرامینگهام بدون آزمایش (D'Agostino et al., 2008):**
   - محاسبه ریسک ۱۰ ساله رویداد قلبی-عروقی (`CVD`) بر اساس سن، جنسیت، BMI، فشار خون سیستولیک (درمان‌شده/درمان‌نشده)، مصرف سیگار و دیابت.
   - محاسبه **سن قلب (Heart Age)** به‌صورت تحلیلی از طریق تطبیق امتیاز خطی فرد با پروفایل مرجع سالم (`BMI = 22.5`، `SBP = 125` بدون دارو، غیرسیگاری و غیردیابتی).
   - **رفرنس:** D'Agostino RB Sr et al. *General cardiovascular risk profile for use in primary care: the Framingham Heart Study.* Circulation. 2008;117(6):743–753.

#### ۵.۲. تست اضطراب اجتماعی (۱۴ سؤال)
- **اساس امتیازدهی:** ۱۴ پرسش غربالگری با مقیاس لیکرت ۴ گزینه‌ای (`0 = اصلاً` تا `3 = شدید/همیشه`)، دامنه امتیاز کل `0–42` با تفکیک ۳ خرده‌مقیاس: ترس و نگرانی (`0–18`)، اجتناب رفتاری (`0–18`) و علائم جسمی (`0–6`).
- **بازه شدت:** `0–10` حداقل/طبیعی · `11–20` خفیف · `21–30` متوسط · `31–42` شدید.
- **رفرنس:** National Institute of Mental Health (NIMH) & NHS Social Anxiety Screening Guidance.

---

## ساختار فنی پروژه

```text
/
├── index.html                           # تنظیمات فارسی (lang="fa" dir="rtl") و فونت‌های Vazirmatn و IBM Plex Mono
├── metadata.json                        # مشخصات اپلیکیشن
└── src/
    ├── index.css                        # Tailwind CSS v4، متغیرهای حالت روشن/تیره و قوانین چاپ
    ├── App.tsx                          # پوسته اصلی، نوار بالایی ۳‌بخشی، نوار کناری و مدیریت سوابق
    ├── types/
    │   └── medical.ts                   # تایپ‌های TypeScript ابزارها، وضعیت‌های بالینی و سوابق
    ├── data/
    │   └── toolsCatalog.ts              # فهرست و فراداده ۲۰ ابزار در ۵ دسته‌بندی تخصصی
    ├── lib/
    │   └── medicalMath.ts               # توابع خالص ریاضی، معادلات بالینی و مبدل‌های واحد
    └── components/
        ├── ToolsDirectory.tsx           # نمای فهرست جامع و جستجوی ابزارها
        ├── HistoryDrawer.tsx            # کشوی سوابق محاسبات (ذخیره‌سازی در localStorage)
        ├── shared/
        │   └── ClinicalUI.tsx           # اجزای رابط بالینی، مقیاس SVG، منحنی استرادیول و طرح Castها
        └── tools/
            ├── RenalTools.tsx           # ابزارهای کلیه و ادرار (۴ ابزار)
            ├── LiverMetabolicTools.tsx  # ابزارهای کبد و متابولیسم (۶ ابزار)
            ├── BloodEndocrineTools.tsx  # ابزارهای خون و تیروئید (۴ ابزار)
            ├── GynecologyTools.tsx      # ابزارهای زنان و هورمون‌ها (۴ ابزار)
            └── LongevityMentalTools.tsx # سن زیستی و تست اضطراب اجتماعی (۲ ابزار)
```

---

## فناوری‌های استفاده‌شده

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (با `@custom-variant dark`)
- **Lucide React** (آیکون‌های رابط کاربری)
- **فونت‌ها:** `Vazirmatn` برای متون فارسی و `IBM Plex Mono` (`tabular-nums`) برای اعداد، واحدها و فرمول‌ها

---

## اجرا و ساخت محلی

```bash
# نصب وابستگی‌ها
npm install

# اجرای محیط توسعه
npm run dev

# بررسی تایپ‌های TypeScript
npm run lint

# ساخت نسخه نهایی تولید (Production Build)
npm run build
```

---

## حریم خصوصی داده‌ها

تمام محاسبات به‌صورت کامل **سمت کلاینت (Client-Side)** درون مرورگر کاربر اجرا می‌شوند و هیچ داده آزمایشگاهی یا فردی به هیچ سرور خارجی ارسال نمی‌شود. سوابق ذخیره‌شده تنها در `localStorage` همان مرورگر نگهداری می‌شوند و کاربر در هر لحظه می‌تواند آن‌ها را حذف یا پاکسازی کامل کند.
