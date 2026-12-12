# Installation & Migration — V4

هذه نسخة المشروع الكاملة، وليست Patch. احتفظ بالمجلد القديم كما هو كنسخة احتياطية. فك ضغط ZIP في مكان جديد، ولا تنسخ المجلد الجديد فوق القديم مباشرة، لأن ذلك سيترك الصفحات المكررة التي حُذفت.

## 1. اختبار النسخة الجديدة

افتح مجلد `the-systems-engineer` الناتج في VS Code، ثم داخل Terminal:

```bash
npm ci
npm run check
npm start
```

افتح `http://localhost:3000/the-systems-engineer/`، وجرب الصفحة الرئيسية، الخريطة، Introduction، Master Roadmap وشجرة الأيام. أوقف السيرفر بـ Ctrl+C ثم:

```bash
npm run typecheck
npm run build
```

إذا نجح البناء، يمكن تشغيل النسخة الإنتاجية باستخدام `npm run serve`.

## 2. الحفاظ على Git history

لم أضمّن `.git` داخل ZIP. بعد نجاح البناء، وإذا لم تعدل المشروع القديم بعد رفع الأرشيف، انسخ **مجلد `.git` فقط** من المشروع القديم إلى جذر المشروع الجديد (المجلد الذي يحتوي `package.json`). أظهر الملفات المخفية في Windows Explorer. لا تنفذ `git init` في النسخة الجديدة، ولا تنسخ `node_modules` أو `docs` من النسخة القديمة إليها. لا تستبدل `.git` إذا كان موجودًا بالفعل.

إذا كانت هناك تغييرات إضافية في القديم بعد رفع ZIP، انقل المحتوى المهم يدويًا أولًا ولا تكتب فوقه. إذا كان القديم Git worktree خاصًا أو لم تجد `.git` كمجلد، استخدم Clone للمستودع وادمج النسخة الجديدة بعناية بدل نسخ بيانات Git.

بعد نسخ `.git`، نفذ:

```bash
git remote -v
git branch --show-current
git fetch origin
git status -sb
```

تأكد أن origin يشير إلى `https://github.com/AbdallahThyab1/the-systems-engineer.git`، وأن الفرع `main` ليس متأخرًا عن origin/main. إذا كان متأخرًا أو مختلفًا، لا تستخدم force push ولا ترفع قبل دمج التغييرات. ظهور الملفات المحذوفة والمتغيرة متوقع، فقد أزلنا الملفات التعليمية الافتراضية والنسخ المتكررة.

## 3. نشر الترقية

في GitHub: Settings → Pages → Source → GitHub Actions. ملف النشر جاهز بالفعل.

```bash
git add .
git diff --cached --stat
git diff --cached
git commit -m "feat: rebuild engineering knowledge base v4"
git push origin main
```

راجع التعديلات قبل Commit. راجع تبويب Actions حتى ينجح Build وDeploy، ثم افتح الموقع:
https://abdallahthyab1.github.io/the-systems-engineer/

لا تحذف النسخة الاحتياطية إلا بعد نجاح البناء والنشر والتحقق من المحتوى.
