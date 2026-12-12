# THE SYSTEMS ENGINEER

**AI-AUGMENTED ENGINEERING · SYSTEMS ATLAS / V4**

Personal engineering knowledge base — AI-assisted learning, project-based practice, technical documentation.

> AI accelerates implementation. Engineering understanding drives decisions.

[Live website](https://abdallahthyab1.github.io/the-systems-engineer/) · [GitHub repository](https://github.com/AbdallahThyab1/the-systems-engineer) · [Deployment status](https://github.com/AbdallahThyab1/the-systems-engineer/actions)

## 01. تشغيل المشروع لأول مرة

المشروع مبني باستخدام Docusaurus 3.10.2 وReact وTypeScript. يستخدم Node.js 24 LTS (تم إعداد CI على الإصدار الرئيسي 24). يُفضل استخدام npm لأن المستودع يحتوي على `package-lock.json`.

من Terminal داخل المجلد الذي يحتوي `package.json`:

```bash
node -v
npm -v
npm ci
npm run check
npm start
```

افتح `http://localhost:3000/the-systems-engineer/`.

قبل النشر، أوقف السيرفر بـ Ctrl+C ثم نفّذ:

```bash
npm run typecheck
npm run build
npm run serve
```

إذا ظهر خطأ لا تتجاوزه ولا ترفع النسخة قبل إصلاحه. `npm run check` فحص للبنية وليس بديلًا عن `npm run build`. لا تستخدم `npm install` بدل `npm ci` ما لم تقصد تغيير الاعتماديات والـ Lockfile.

## 02. بنية المشروع

```text
the-systems-engineer/
├── .github/workflows/deploy.yml
├── docs/
│   ├── intro.mdx
│   ├── master-roadmap.mdx
│   ├── 01-application-engineering/
│   │   ├── _category_.json
│   │   ├── overview.mdx
│   │   ├── day-00.md
│   │   └── day-01.md ... day-07.md
│   └── 02-backend-and-data-engineering/
│       ├── _category_.json
│       └── overview.md
├── plugins/remark-bilingual.ts
├── scripts/check-project.mjs
├── src/
│   ├── components/
│   ├── data/roadmap.ts
│   ├── css/custom.css
│   └── pages/index.tsx
├── static/img/
├── templates/
├── docusaurus.config.ts
├── sidebars.ts
├── package.json
└── package-lock.json
```

تُولّد القائمة الجانبية تلقائيًا. يتم تعطيل إزالة البادئات الرقمية من المسارات؛ لا تغير `numberPrefixParser` دون تحديث جميع الروابط. الصفحة الرئيسية تعرض فقط المحاور العليا، وتُعرض تفاصيل الأيام داخل Sprint. `src/data/roadmap.ts` هو مصدر بيانات الخريطة وعناوين الأيام ومخرجاتها. المحاور 03–06 اقتراحات وليست خطة معتمدة. Day 00 صفحة تهيئة اختيارية لا تزيد عدد أيام الدراسة السبعة.

## 03. إضافة أو تعديل التوثيق

1. مزامن المشروع قبل بدء العمل (تأكد أولًا من أن الفرع هو `main` ولا توجد تعديلات محلية غير محفوظة):

```bash
git status -sb
git pull --ff-only origin main
npm start
```

2. جهّز ملف اليوم باستخدام `templates/day-template.md` والتعليمات في `templates/ai-instructions.md` و`templates/documentation-standard.md`.
3. استبدل محتوى الملف الموجود، مثل `docs/01-application-engineering/day-01.md`، بالتوثيق الكامل. لا تحتفظ بـ `.md` و`.mdx` للمعرّف نفسه. احتفظ بعنوان اليوم و`sidebar_position` (اليوم + 2)، واحذف ملاحظة Planned content فقط عند تجهيز الدرس الحقيقي.
4. راجع الواجهة محليًا. أضف أو احذف صفحات أخرى وفق الخطة، وحدّث الروابط في `src/data/roadmap.ts` عند الحاجة.
5. أوقف السيرفر ثم نفذ:

```bash
npm run check
npm run typecheck
npm run build
git status
git add .
git diff --cached --stat
git diff --cached
git commit -m "docs: update application engineering documentation"
git push origin main
```

إذا فشل أي أمر فحص أو Build، توقف وأصلح الخطأ أولًا. قبل Commit راجع الملفات والمحتوى حتى لا تُنشر معلومات خاصة أو Secrets. لا ترفع `node_modules` أو `build` أو ملفات البيئة.

## 04. النشر التلقائي

في GitHub افتح Settings → Pages → Build and deployment → Source → GitHub Actions. ملف `.github/workflows/deploy.yml` موجود مسبقًا، ويقوم بـ `npm ci` ثم فحص البنية وبناء الموقع ونشر `build/` عند Push إلى `main`. راجع تبويب Actions وتأكد من نجاح Build وDeploy، ثم افتح الموقع المنشور. لا تستخدم `npm run deploy` أو gh-pages branch بالتوازي مع هذا المسار.

## 05. الأوامر المفيدة

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies. |
| `npm start` | Local development server. |
| `npm run check` | Validate known routes, unique doc IDs, imports and lockfile consistency. |
| `npm run typecheck` | TypeScript semantic validation. |
| `npm run build` | Production build. |
| `npm run serve` | Preview the production build. |
| `npm run clear` | Clear Docusaurus generated cache when needed. |
| `git status` | Inspect local changes. |
| `git push origin main` | Publish changes via Actions after successful checks. |

## 06. Arabic & English content

الواجهة إنجليزية، والوضع الداكن ثابت. إضافة Remark المحلية تضبط اتجاه الفقرات والعناوين العربية تلقائيًا وفق محتواها، بينما تبقى الأكواد LTR. يمكن تحديد `dir` و`lang` يدويًا في الحالات المختلطة التي تحتاج ذلك. استعمل ملفات MDX للمكونات التفاعلية وMarkdown العادي لمعظم المحتوى. لا تغير ملفات الإضافة دون اختبار RTL.

## 07. إدارة التعديلات

| Action | Commit example |
| --- | --- |
| Add lesson | `docs: add application engineering day 01` |
| Revise lesson | `docs: revise React notes` |
| Design | `style: refine documentation layout` |
| Bug fix | `fix: repair RTL rendering` |
| CI | `ci: update pages deployment` |

راجع `SETUP.md` عند الانتقال من نسخة قديمة، و`RELEASE_NOTES.md` لمعرفة التعديلات وحدود الاختبار.
