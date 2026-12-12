# Documentation Kit — V1.0

THE SYSTEMS ENGINEER / Engineering Documentation Standard

## Install (Windows or Linux)

1. Extract the ZIP.
2. Copy the included `templates` folder into the root of your existing `the-systems-engineer` project, next to `package.json`. Merge folders and replace matching template files. Back up any customized files first.
3. Keep `docs/`, `src/`, `plugins/`, `static/`, `docusaurus.config.ts` and `sidebars.ts` unchanged. No npm installation or configuration edits are required.

## Files

| File | Role |
| --- | --- |
| `documentation-standard.md` | معيار المحتوى والعمق والنطاق والتحقق والتنسيق. |
| `day-template.md` | قالب عملي قابل للنسخ لكل يوم، وليس درسًا مكتملًا. |
| `ai-instructions.md` | تعليمات جاهزة للذكاء الاصطناعي وطلب يومي موحد. |
| `README.md` | دليل الاستخدام هذا. |

## Daily use

أرفق الـ Roadmap المعتمدة والملفات الثلاثة الأولى عند بدء محادثة تعليمية جديدة، أو أتح للأداة قراءتها من المستودع. استخدم طلب اليوم الموجود في `ai-instructions.md`. الناتج المطلوب ملف واحد مكتمل، مثل `day-01.md`.

ضع الملف الناتج في `docs/01-application-engineering/`؛ لا تنقل مجلد templates كله إلى docs. احتفظ بنسخة واحدة لكل يوم؛ إذا كان `day-01.mdx` موجودًا بالفعل، استبدله أو غيّر امتداده دون الاحتفاظ بملفين متطابقين في doc ID. لا تنشر placeholders أو ملاحظات القالب.

```text
the-systems-engineer/
  package.json
  templates/
    README.md
    documentation-standard.md
    day-template.md
    ai-instructions.md
  docs/
    01-application-engineering/
      overview.md
      day-01.md   (replace the planned-content page when ready)
```

شغّل `npm start` لمعاينة الدرس، ثم `npm run build` قبل النشر. إذا لم تضف محتوى إلى docs، فلن يغيّر تركيب templates تصميم الموقع أو القائمة الجانبية. هذه الملفات ليست إضافة برمجية ولا يتم تطبيق تعليماتها تلقائيًا على AI.

## Local validation limitation

تم إعداد الملفات وفق بنية Docusaurus الحالية والقالب والإضافة الثنائية اللغة الموجودة في الحزمة السابقة. فحص الملف والتحقق من بناء الموقع عمليتان منفصلتان. اختبر البناء في مشروعك بعد إضافة أول درس فعلي.
