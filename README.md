# THE SYSTEMS ENGINEER

**AI-AUGMENTED ENGINEERING · Personal Engineering Knowledge Base**

منصة التوثيق الهندسي لبرنامج **Engineering Development Program**، تجمع المعرفة التقنية والتطبيقات العملية ضمن مسار هندسي منظم.

> AI accelerates implementation. Engineering understanding drives decisions.
>
> ONE SPRINT. ONE FOCUS. ONE DELIVERABLE.

- **Live website:** [THE SYSTEMS ENGINEER](https://abdallahthyab1.github.io/the-systems-engineer/)
- **Repository:** [GitHub](https://github.com/AbdallahThyab1/the-systems-engineer)
- **Stack:** Docusaurus · React · TypeScript · Markdown / MDX · GitHub Actions · GitHub Pages

## 01. Project Structure

```text
the-systems-engineer/
├── docs/                         # المحتوى الهندسي المنشور
│   ├── master-roadmap.md
│   └── 01-application-engineering/
│       ├── _category_.json
│       ├── overview.md
│       └── day-01.md             # مثال لملف يوم دراسي
├── templates/                    # قوالب ومعايير إعداد المحتوى
│   ├── documentation-standard.md
│   ├── day-template.md
│   └── ai-instructions.md
├── src/                          # تصميم الموقع ومكوناته
├── static/                       # الصور والملفات الثابتة
├── plugins/                      # إضافات معالجة المحتوى وRTL
├── .github/workflows/deploy.yml  # النشر التلقائي
├── docusaurus.config.ts          # إعدادات الموقع
├── sidebars.ts                   # القائمة الجانبية
├── package.json
└── package-lock.json
```

## 02. Initial Setup — مرة واحدة

عند تنزيل المشروع على جهاز جديد، تأكد من توفر Git وNode.js (يفضل Node.js 24 LTS لمطابقة بيئة النشر) وnpm، ثم نفذ:

```bash
git clone https://github.com/AbdallahThyab1/the-systems-engineer.git
cd the-systems-engineer
npm ci
npm start
```

افتح الموقع المحلي: [http://localhost:3000/the-systems-engineer/](http://localhost:3000/the-systems-engineer/).

إذا كان المشروع موجودًا على جهازك بالفعل، فلا تحتاج إلى إعادة `git clone` أو تثبيت الاعتماديات عند كل تعديل. استخدم `npm ci` عند الحاجة إلى إعادة التثبيت وفق ملف القفل، خصوصًا بعد تغيّر الاعتماديات.

## 03. Daily Workflow — سير العمل اليومي

هذه هي الآلية المعتمدة عند إضافة محتوى أو تعديله أو حذفه.

```text
Pull → Edit → Preview → Build → Commit → Push → Deploy → Verify
```

### Step 1 — Synchronize

من Terminal داخل المجلد الذي يحتوي على `package.json`، تحقق من حالة المشروع:

```bash
git status
git branch --show-current
```

إذا كنت على الفرع `main` ولا توجد تغييرات محلية غير محفوظة في Git، نفذ:

```bash
git pull --ff-only origin main
```

إذا ظهرت تغييرات محلية أو تعارض، راجعها واحفظ عملك قبل المزامنة. لا تستخدم أوامر الحذف أو إعادة الضبط القسري لمعالجة التعارض.

### Step 2 — Edit Content

شغّل الموقع محليًا أثناء العمل:

```bash
npm start
```

| العملية | الإجراء |
| --- | --- |
| إضافة يوم دراسي | إنشاء ملف جديد داخل مجلد المرحلة، مثل `day-02.md`. |
| تعديل الشرح | فتح ملف Markdown الموجود وتعديل محتواه ثم حفظه. |
| إضافة صورة | وضعها في `static/img/` وربطها داخل المحتوى. |
| إعادة تسمية أو حذف صفحة | تعديل الاسم أو حذف الملف المطلوب، ثم تحديث الروابط التي تشير إليه. |
| تعديل التصميم | تعديل الملفات ذات الصلة داخل `src/`. |
| تعديل معيار التوثيق | تحديث الملفات الموجودة داخل `templates/`. |

تظهر معظم تعديلات المحتوى مباشرة في الموقع المحلي عند حفظ الملف. إضافة ملفات التوثيق تظهر تلقائيًا في القائمة الجانبية وفق إعدادات Sidebar الحالية.

### Step 3 — Validate

راجع الصفحة محليًا، وتأكد من صحة المحتوى والروابط واتجاه العربية وتنسيق الأكواد. أوقف السيرفر باستخدام `Ctrl + C`، ثم نفذ:

```bash
npm run build
```

يمكنك معاينة نسخة الإنتاج محليًا أيضًا:

```bash
npm run serve
```

لا ترفع تغييرًا إذا فشل البناء. أصلح الخطأ وأعد المحاولة أولًا.

### Step 4 — Commit & Push

راجع التغييرات، ثم أضفها إلى Git:

```bash
git status
git diff
git add .
git diff --cached --stat
git diff --cached
```

تأكد من أن الملفات المضافة هي المقصودة، وأنها لا تحتوي على مفاتيح API أو أسرار أو بيانات خاصة. ثم احفظ التعديل وارفعه:

```bash
git commit -m "docs: add application engineering day 01"
git push origin main
```

غيّر رسالة Commit بما يصف التعديل الفعلي. يمكن إضافة ملف محدد بدلًا من `git add .` إذا أردت رفع جزء معين فقط.

### Step 5 — Verify Deployment

بعد Push، ينفذ GitHub Actions التثبيت والبناء والنشر تلقائيًا **إذا كان Workflow مفعّلًا ومضبوطًا للنشر على GitHub Pages**.

1. افتح [Actions](https://github.com/AbdallahThyab1/the-systems-engineer/actions).
2. افتح آخر تشغيل لـ Deployment Workflow وتحقق من نجاح Build وDeploy.
3. افتح [الموقع المنشور](https://abdallahthyab1.github.io/the-systems-engineer/) وتأكد من ظهور التعديلات.

إذا فشل النشر، افتح سجل الخطوة الفاشلة، أصلح السبب محليًا، ثم نفذ Commit وPush جديدين. رفع الكود وحده لا يعني أن الموقع تم تحديثه بنجاح.

## 04. Adding Documentation — إضافة محتوى جديد

نجهز ملفًا واحدًا متكاملًا لكل يوم دراسي وفق `templates/documentation-standard.md` و`templates/day-template.md` و`templates/ai-instructions.md`، ثم نضعه في مجلد المرحلة.

مثال: اليوم الثاني من Application Engineering:

```text
docs/01-application-engineering/day-02.md
```

بداية الملف (Front Matter ثم المحتوى):

```markdown
---
title: "Day 02 — React & UI Engineering"
sidebar_position: 3
---

## Overview

الشرح الهندسي باللغة العربية مع المصطلحات الإنجليزية.

## Practical Implementation

التطبيق العملي والأمثلة البرمجية.

## References

المصادر الرسمية.
```

ترتيب `overview.md` هو 1، واليوم الأول 2، واليوم الثاني 3، وهكذا. استخدم ملفًا واحدًا لكل صفحة؛ لا تنشئ `day-02.md` و`day-02.mdx` لنفس المسار.

للصور داخل Markdown، يمكن استخدام مسار نسبي إلى مجلد `static/img/`، مثل المثال التالي من داخل مجلد المرحلة:

```markdown
![Architecture diagram](../../static/img/architecture.png)
```

استخدم اسم الملف الحقيقي، وراعِ حالة الأحرف لأن بيئة النشر تعمل على Linux. راجع الصورة أثناء المعاينة وبعد البناء.

## 05. Commit Convention

| Type | Example |
| --- | --- |
| إضافة محتوى | `docs: add application engineering day 02` |
| تعديل محتوى | `docs: update API integration examples` |
| حذف محتوى | `docs: remove outdated notes` |
| تعديل التصميم | `style: refine documentation layout` |
| إصلاح خطأ | `fix: resolve RTL rendering issue` |
| تعديل القوالب | `docs: update documentation standard` |
| تحديث الاعتماديات | `chore: update dependencies` |
| تعديل النشر | `ci: update deployment workflow` |

## 06. Useful Commands

| Command | Purpose |
| --- | --- |
| `npm ci` | تثبيت الاعتماديات وفق `package-lock.json`. |
| `npm install` | تثبيت الاعتماديات أو تحديث ملف القفل حسب الحاجة. |
| `npm start` | تشغيل بيئة التطوير المحلية. |
| `npm run build` | بناء النسخة الإنتاجية والتحقق من التوثيق. |
| `npm run serve` | معاينة آخر نسخة إنتاجية تم بناؤها. |
| `npm run clear` | تنظيف ملفات Docusaurus المولدة وذاكرته المؤقتة عند الحاجة. |
| `git status` | عرض حالة التغييرات. |
| `git diff` | مراجعة التغييرات غير المجهزة للـ Commit. |
| `git log --oneline -5` | عرض آخر خمسة Commits. |

## 07. Deployment & Maintenance

- **Branch:** `main`
- **Hosting:** GitHub Pages
- **Deployment source:** GitHub Actions
- **Workflow:** `.github/workflows/deploy.yml`
- **Build output:** `build/`

التأكد من أن إعدادات المستودع `Settings → Pages → Source` تشير إلى `GitHub Actions` يتم مرة واحدة. لا تستخدم `npm run deploy` أو النشر اليدوي إلى `gh-pages` ضمن آلية النشر التلقائي الحالية.

احتفظ بـ `package-lock.json` في Git، ولا ترفع `node_modules/` أو `build/` أو `.docusaurus/` أو ملفات الأسرار. المستودع والموقع العامان ليسا مكانًا للمعلومات الخاصة.

## 08. Quick Reference

بعد بدء العمل ومزامنة الفرع، هذه الأوامر تكفي لمعظم التحديثات اليومية:

```bash
npm start
```

عدّل المحتوى واحفظه وراجعه محليًا، ثم أوقف السيرفر:

```bash
npm run build
git status
git add .
git diff --cached
git commit -m "docs: update engineering documentation"
git push origin main
```

تحقق من نجاح [GitHub Actions](https://github.com/AbdallahThyab1/the-systems-engineer/actions) وظهور التغييرات على الموقع المنشور.

---

**Maintainer:** Abdallah Thyab

**Methodology:** AI-assisted learning · Project-based practice · Docs as Code
