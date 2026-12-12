# Engineering Documentation Standard — V1.0

**THE SYSTEMS ENGINEER / PERSONAL ENGINEERING KNOWLEDGE BASE**

AI accelerates implementation. Engineering understanding drives decisions.

ONE SPRINT. ONE FOCUS. ONE DELIVERABLE.

## 1. Purpose & deliverable

التوثيق مرجع هندسي للتعلم والفهم والتطبيق المستقل، وليس تجميعًا لتعريفات أو تفريغًا للمحادثات. يُعد كل يوم في ملف Markdown واحد مكتمل وجاهز للدراسة والنشر، دون مرحلة مسودات أو إنتاج ملف مستقل لكل عنوان فرعي. يكون المحتوى صالحًا للرجوع إليه لاحقًا، ويرتبط بالمشروع الفعلي من البداية. بعد تنفيذ المتعلم، تُحدّث نتائج التحقق داخل الملف نفسه بدل إنشاء نسخة مكررة.

المستهدف: مهندس حاسوب ومطور برمجيات يتعلم بأسلوب AI-Augmented Engineering. يملك القدرة على اتخاذ القرارات وفهم التغييرات والتحقق منها، ولا يتعامل مع مخرجات AI باعتبارها صحيحة تلقائيًا.

## 2. Scope contract — Sprint 01

**Application Engineering:** تطوير تطبيق Frontend متكامل مع API جاهزة، باستخدام Next.js وReact وTypeScript وTailwind CSS وGit/GitHub وAI Coding Agent. المخرج: Product Management Dashboard منشور، ومستودع GitHub، وتوثيق هندسي شخصي.

التقسيم التالي هو النسخة المعتمدة ذات السبعة أيام. لا يعيد التوثيق ترتيبها أو يضيف مرحلة جديدة تلقائيًا.

| Day | Focus area | Daily application outcome |
| --- | --- | --- |
| 01 | AI-Augmented Development & Project Foundations | Requirements، خطة التنفيذ، مستودع المشروع، إعداد AI Agent وتشغيل المشروع. |
| 02 | React & UI Engineering | Dashboard UI ومكونات قابلة لإعادة الاستخدام. |
| 03 | Next.js Architecture & Project Structure | صفحات ومسارات وبنية منظمة. |
| 04 | Rendering, State & Data Flow | فهم سلوك العرض والحالة وتدفق البيانات وتطبيقه. |
| 05 | API Integration & Application Logic | CRUD وربط API جاهزة ومعالجة حالات العرض والفشل. |
| 06 | Application Quality & Engineering Validation | مراجعة واختبارات وتشخيص وإصلاح وتعديل مستقل. |
| 07 | Production Build & Application Delivery | بناء ونشر وتوثيق وتسليم وتقييم. |

### Depth policy

| Level | Required competence | Examples in this sprint |
| --- | --- | --- |
| Deep understanding | تفسير آلية العمل واتخاذ القرار وتشخيص الأخطاء وتنفيذ ميزة | React mental model، Next.js architecture، state، rendering، API integration، AI workflow |
| Practical understanding | استخدام الأدوات وقراءة إعداداتها وتعديلها والتحقق من نتائجها | TypeScript، Tailwind، Git، npm، testing، build configuration |
| Essential awareness | معرفة الغرض والحدود والقدر الذي يسمح بالتشغيل دون التوسع الداخلي | Node.js runtime، compilation internals، bundler internals، server infrastructure |

لا يُقاس العمق بعدد الصفحات أو الأكواد. أي معلومة إضافية يجب أن تخدم الفهم أو القرار أو التطبيق أو تشخيص مشكلة فعلية في نطاق اليوم. إذا كانت مهمة للمرحلة التالية، اذكرها بجملة قصيرة في قسم Deferred ولا تشرحها بالتفصيل.

### Explicit exclusions

الدراسة المعمقة في Node.js internals وbuilt-in modules وCryptography وCLI Engineering وadvanced package engineering وBackend/API implementation وdatabase engineering وadvanced DevSecOps مؤجلة إلى Backend & Data Engineering أو مراحل الأنظمة المناسبة. الملفات السبعة القديمة محفوظة لمرحلة Node.js Foundations. لا تعاد صياغتها ضمن Sprint 01.

يُسمح بشرح Node.js وnpm وModules وScripts بالحد اللازم لتشغيل وإدارة التطبيق. Server Components وServer Actions وRoute Handlers تُشرح بالقدر المطلوب لفهم Next.js أو حماية الأسرار والتكامل، دون بناء Backend مستقلة. Authentication integration لا تعني تصميم نظام مصادقة من الصفر. لا تفرض Redux أو Axios أو مكتبة UI أو أداة اختبار إذا لم تتطلبها الحاجة. استخدم Mock API عند الحاجة وميّز بين CRUD المحاكاة وعمليات الحفظ الدائم.

## 3. Authoring workflow

```text
Approved roadmap + current project context
                 |
                 v
      Verify scope and references
                 |
                 v
       Complete daily Markdown
                 |
                 v
     Review examples and limitations
                 |
                 v
     Study + implement + validate
                 |
                 v
     Update same file with evidence
```

يبدأ إعداد كل يوم من القائمة المعتمدة للموضوعات ومخرجه العملي. لا تطلب من المتعلم اعتماد العناوين مرة أخرى ما لم يطلب تغيير النطاق. استخدم الهيكل في day-template.md بمرونة. أعد ترتيب العناوين الداخلية حسب الاعتماد المنطقي بين المفاهيم؛ لا تفرض أقسامًا فارغة أو جداول شكلية.

يكون AI حاضرًا منذ اليوم الأول: Requirements → Plan → Generate → Understand → Validate → Refine → Deliver. اشرح كيف يقيّد المهندس مهمة الوكيل ويراجع diff ويحمي الأسرار ويتحقق من المخرجات. لا تُخلط دراسة AI application engineering بتدريب النماذج أو بناء agents من الصفر.

## 4. Content architecture

الأقسام الأساسية هي Overview، Learning Objectives، Technical Knowledge، Practical Implementation، Validation، References. يضاف Engineering Decisions أو Common Mistakes أو Diagrams أو Takeaways حيث توجد قيمة حقيقية. يُسمح بدمج الأقسام المتقاربة وإزالة غير اللازم. لا تحوّل كل مصطلح إلى فصل مستقل.

للمفهوم المهم: تعريف دقيق، نموذج ذهني، آلية عمل، استخدام فعلي داخل التطبيق، مثال أو مفاضلة عند الحاجة، وحدود أو أخطاء شائعة. لا تكرر نفس التعريف في الملخص والجدول والنص. اجعل الأسئلة الختامية تقيس القدرة على التفسير والتنفيذ لا حفظ النص حرفيًا.

## 5. Technical writing & bilingual design

- الشرح عربي واضح ومهني، والمصطلحات والأسماء التقنية بالإنجليزية الأصلية. العناوين وواجهات الأكواد بالإنجليزية افتراضيًا.
- اشرح المصطلح عند أول استخدام مهم، ولا تترجم ترجمة حرفية تُضعف المعنى. فرّق بين المفهوم والـ API والمكتبة والتقنية.
- الفقرات قصيرة نسبيًا ومترابطة، وتبدأ بالعربية غالبًا ليسهل اتجاه النص. النصوص الإنجليزية مستقلة، والأكواد دائمًا LTR.
- استخدم Bold للمفاهيم المهمة لا لكل جملة. استخدم `inline code` للأسماء البرمجية والأوامر والمسارات.
- الجداول للمقارنة أو التلخيص، والمخططات للعلاقات والتدفقات، والقوائم للخطوات. لا تستخدم الرموز الزخرفية أو مؤشرات تقدم مصطنعة.
- حافظ على الهوية الحالية والخطوط والـ Dark/Light Mode؛ لا تكتب CSS أو JavaScript مخصصًا في كل صفحة.

## 6. Docusaurus compatibility contract

الموقع يستخدم Classic preset وTypeScript، ويحتفظ بإضافة remark-bilingual المحلية وإعداد English UI مع اتجاه عربي تلقائي حسب النص. لا يعدّل هذا المعيار إعدادات الموقع أو الإضافة أو ملفات التصميم.

- اكتب UTF-8 بامتداد `.md` افتراضيًا؛ استخدم MDX فقط لحاجة مثبتة. القالب متوافق مع صيغة MDX المستخدمة في Docusaurus دون imports.
- Front matter في أول الملف: `title` و`sidebar_label` و`sidebar_position` و`description`. استخدم قيمًا نصية مقتبسة، ولا تضف H1 مكررًا لأن العنوان يعرض من metadata.
- احتفظ بالتسمية `docs/01-application-engineering/day-01.md` إلى `day-07.md`. الـ Overview ترتيبه 1؛ Day 00 (Orientation) ترتيبه 2؛ Day 01 ترتيبه 3؛ Day 07 ترتيبه 9. تحقق من عدم وجود `.mdx` و`.md` بالاسم نفسه.
- استخدم H2 للأقسام وH3 للتفاصيل. لا تخطِّ مستويات العناوين بلا سبب. لا تضف جدول محتويات يدويًا مكررًا، لأن Docusaurus يوفره تلقائيًا.
- اكتب التعبيرات البرمجية والرموز التي تتضمن الأقواس المعقوفة أو علامات HTML داخل inline code أو fenced code blocks، لأن MDX قد يفسرها كـ JSX أو JavaScript. تجنب HTML الخام غير الصالح لـ JSX.
- استخدم fenced code blocks مع language tag مناسب مثل `tsx` و`typescript` و`bash` و`powershell` و`json` و`text`. يمكن وضع `title="src/file.ts"` عند الحاجة.
- استخدم `:::tip` و`:::note` و`:::warning` باعتدال وأغلق كل admonition بعلامة `:::` منفردة. اترك أسطرًا فارغة حول المحتوى.
- لا تعتمد Mermaid قبل تفعيلها في المشروع. المخططات النصية داخل `text` خيار آمن، أو SVG/PNG موجود فعليًا عند الحاجة؛ لا تستخدم مسارات أصول وهمية.
- استخدم روابط Markdown النسبية للملفات الموجودة فقط. لا تضف روابط لأيام لم تُنشأ بعد؛ المشروع يرفض الروابط المكسورة أثناء البناء.
- يمكن تحديد الاتجاه صراحة في عنصر JSX مثل المثال الآتي إذا لم ينجح الاستدلال التلقائي، دون قلب اتجاه الموقع كله:

```mdx
<div dir="rtl" lang="ar">

هذه فقرة عربية تتضمن مصطلح API.

</div>
```

الإضافة الحالية تعتمد على استدلال لغوي، لذلك راجع الفقرات المختلطة والجداول في المتصفح. لا تدّع دعم جميع حالات النص ثنائي الاتجاه دون اختبار.

## 7. Code & practical engineering

- اجعل المثال صغيرًا ومتماسكًا وقابلًا للفهم؛ إذا كان جزءًا من Feature حقيقية، اذكر الملف ومسؤولياته والتغييرات اللازمة في بقية المشروع. لا تقدم snippets معزولة باعتبارها تطبيقًا كاملًا.
- اذكر الاعتماديات والإصدارات المؤثرة قبل الاستخدام؛ لا تخلط APIs من إصدارات مختلفة. استعمل package manager واحدًا وفق المشروع. لا تفرض تثبيت مكتبات للشرح فقط.
- أوامر مشتركة بين Windows وLinux تُكتب مرة واحدة؛ افصل PowerShell وBash فقط عند اختلاف السلوك. لا تفترض صلاحيات أو نظام ملفات أو أسماء ملفات غير مؤكدة.
- فرق بين expected output وبين output تم الحصول عليه فعليًا. لا تخترع نتائج الاختبارات أو صور تشغيل المشروع.
- اربط التطبيق بمتطلبات اليوم ومعايير قبول قابلة للرصد. اشرح ماذا يختبر المهندس وكيف يراجع diff وكيف يعيد إنتاج الخطأ. أدرج حالة نجاح وحالة فشل ذات صلة عندما يكون ذلك ممكنًا.
- لا تنشر مفاتيح API أو Tokens أو ملفات البيئة السرية. لا تعتمد على client-side validation لحماية Backend. تحقق من حدود البيانات غير الموثوقة؛ TypeScript ليس runtime validator.

## 8. Sources & factual verification

الأولوية للتوثيق الرسمي للمشروع أو اللغة، ثم standards والمراجع الهندسية الموثوقة، ثم المصادر الثانوية عند الحاجة. استخدم روابط مباشرة إلى الصفحات ذات الصلة، وتحقق من الادعاءات التي تتغير مع الإصدارات عند توفر البحث. لا تضف قائمة مصادر لم تُستخدم أو لم يتم التحقق منها باعتبارها معتمدة.

إذا طلب المتعلم شرح مصدر محدد، اجعله الأساس وميّز أي توسع خارجي. إذا تعذر فتح مصدر أو تشغيل مثال، اذكر ذلك. لا تنقل نصوصًا طويلة من المراجع؛ اشرح بفهمك مع الإسناد. حدد الإصدار والتاريخ عند تأثيرهما على صحة المعلومة، وليس كزخرفة.

## 9. Quality gates & completion

قبل تسليم الملف: تأكد من تغطية جميع موضوعات اليوم المعتمدة، وعدم وجود دراسة مؤجلة بلا حاجة، واكتمال الشرح والأمثلة، وصحة metadata والأكواد والروابط، وعدم وجود placeholders، ووضوح حالات التحقق الفعلي وحدوده. عند توفر البيئة، اختبر الأكواد المهمة والبناء. لا تدّع اختبارًا لم يُنفذ.

بعد إضافة الملف: شغّل `npm start` وافحص الصفحة والعناوين والقائمة والاتجاه والأكواد والروابط، ثم نفّذ `npm run build` للتحقق من جاهزية النشر. لا يعتبر نجاح بناء التوثيق دليلًا على صحة جميع أمثلته أو إتقان المتعلم.

**Documentation completed** تعني أن المحتوى جاهز للدراسة. **Learning completed** تعني أن المتعلم يستطيع شرح الفكرة، واتخاذ القرار، وتنفيذ المخرج والتحقق منه بصورة مستقلة. لا تخلط الحالتين.

## 10. Platform references

- [Docusaurus — Markdown features](https://docusaurus.io/docs/markdown-features)
- [Docusaurus — Docs plugin and front matter](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs)
- [Docusaurus — Markdown links](https://docusaurus.io/docs/markdown-features/links)
- [Docusaurus — Configuration](https://docusaurus.io/docs/api/docusaurus-config)
