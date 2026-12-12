---
title: "Source Map & Backend Curriculum"
sidebar_label: "Source Map & Backend Curriculum"
sidebar_position: 19
description: "Source Map & Backend Curriculum"
---

**SPRINT 02 / COVERAGE & CONTINUATION**

هذه الصفحة تسجل مصادر القسم وحدود التغطية، وتفصل الموضوعات المشروحة عن خطة المسار الطويلة. لا تمثل حالة إتقان أو اعتماد الجدول الزمني.

## 01. Source inventory

| Archive / file | Treatment |
| --- | --- |
| `node.zip` — eight Arabic Markdown chapters | دمج وتكييف الفصول 01–08، مع تصحيحات هندسية ومخططات محلية |
| `javascript-nodejs-typescript-knowledge-base.md` | استخدام التفريغ لتحديد 45 موضوعًا واستكمال الفجوات، لا إعادة نشر النسخة الإنجليزية المكررة |
| `JS & TS & Node.js_compressed.pdf` | 88 صفحة فعلية مصورة؛ معاينة بصرية على مستوى مجموعات الصفحات ومقارنة نطاقها بالفهرس المتاح؛ لم تنفذ إعادة نسخ حرفية لكل سطر |
| `engineering-knowledge-base.zip` — `docs/backend-engineering-foundations/typescript.md` | نقل المحتوى إلى 09 و10، وتحويل تنسيق Zensical وإضافة أمثلة متوافقة |
| `docs/backend-engineering-foundations/index.md` | دمج أهداف المسار والمنهج ذي المحاور التسعة في Overview وهذه الصفحة |
| `master-documentation-prompt.md`, `DOCUMENTATION-TEMPLATE.md` | تطبيق فلسفة الفهم والآلية والتطبيق والقرار الهندسي؛ تكييف Markdown/Admonitions والمخططات لـ Docusaurus |
| `docs/index.md`, `docs/markdown.md`, `README.md`, `zensical.toml`, `site/`, `.cache/`, CSS/JS | مراجع للمشروع السابق وليست دروس Backend؛ لم تنقل ملفات البناء أو إعدادات Zensical أو شيفرته |

الـ PDF مسح ضوئي بخط اليد وليس PDF نصيًا، ولا يمكن ضمان قراءة كل حرف فيه من التفريغ الموجود. التفريغ نفسه يذكر 90 صفحة، بينما الأرشيف الحالي يحتوي فعليًا 88 صفحة. حافظنا على ما تدعمه النصوص، ولم نخترع نصًا لملاحظة غير مقروءة. الملاحظات المترددة في التفريغ الأصلي (خصوصًا الصفحتين المقلوبتين 57–58، أجزاء CLI وبعض الهوامش) أعيد شرح مفاهيمها من المراجع بدل تقديم اقتباس مؤكد من خط اليد. لم نضع صورة الدفتر الشخصية في الموقع العام؛ احتفظ بالـ ZIP الأصلي محليًا للمراجعة.

## 02. Notebook coverage map — 45 topics

| Original section | Documentation |
| --- | --- |
| 01 — Intro & terminology | [Language platform](./02-language-runtime-toolchain.md) |
| 02 — Memory and comments | [Language platform](./02-language-runtime-toolchain.md), [Type modeling](./11-type-modeling.md) |
| 03 — Output, evaluation & literals | [Type modeling](./11-type-modeling.md) |
| 04 — Variables & bindings | [Type modeling](./11-type-modeling.md) |
| 05 — Data types | [Values & types](./03-values-types-operators.md) |
| 06 — Hoisting | [Type modeling](./11-type-modeling.md) |
| 07 — Naming | [Type modeling](./11-type-modeling.md) |
| 08 — Expressions & operators | [Values & operators](./03-values-types-operators.md) |
| 09 — Conversion, coercion, casting | [Values & operators](./03-values-types-operators.md) |
| 10 — Control flow | [Control flow](./04-control-flow-data-structures.md) |
| 11 — Functions | [Functions](./05-functions-scope-closures.md) |
| 12 — Arrays | [Data structures](./04-control-flow-data-structures.md) |
| 13 — Objects | [Data structures](./04-control-flow-data-structures.md) |
| 14 — call, apply, bind | [Functions](./05-functions-scope-closures.md) |
| 15 — Prototypes | [OOP](./06-prototypes-oop-generics.md) |
| 16 — Constructors, classes, OOP | [OOP](./06-prototypes-oop-generics.md) |
| 17 — Closures & factories | [Functions](./05-functions-scope-closures.md), [Type modeling](./11-type-modeling.md) |
| 18 — Date | [Type modeling](./11-type-modeling.md) |
| 19 — Errors | [Errors & async](./07-errors-async.md) |
| 20 — Async | [Errors & async](./07-errors-async.md) |
| 21 — Node architecture | [Node runtime](./08-nodejs-runtime.md) |
| 22 — Setup, CLI, REPL | [Node runtime](./08-nodejs-runtime.md), [Project setup](./09-typescript-project-setup.md), [CLI](./15-cli-engineering.md) |
| 23 — Modules & bindings | [Module systems](./12-module-systems.md) |
| 24 — File system | [File system & JSON](./13-file-system-json.md) |
| 25 — Buffer, encoding, streams | [Buffers & streams](./14-buffers-streams.md) |
| 26 — npm and package.json | [Package engineering](./10-package-dependency-engineering.md) |
| 27 — Process, Commander, Inquirer | [CLI engineering](./15-cli-engineering.md) |
| 28 — libuv, event loop, pool | [Node runtime](./08-nodejs-runtime.md) |
| 29 — Crypto | [Crypto](./16-crypto-foundations.md) |
| 30 — TypeScript lifecycle | [Language platform](./02-language-runtime-toolchain.md), [Project setup](./09-typescript-project-setup.md) |
| 31 — TypeScript setup | [Project setup](./09-typescript-project-setup.md) |
| 32 — package.json | [Package engineering](./10-package-dependency-engineering.md) |
| 33 — Running & building | [Project setup](./09-typescript-project-setup.md) |
| 34 — tsconfig.json | [Project setup](./09-typescript-project-setup.md) |
| 35 — TS variables | [Type modeling](./11-type-modeling.md) |
| 36 — Destructuring, rest, spread | [Data structures](./04-control-flow-data-structures.md) |
| 37 — Advanced types | [Type modeling](./11-type-modeling.md) |
| 38 — Interfaces & utilities | [Type modeling](./11-type-modeling.md) |
| 39 — Generics | [OOP & generics](./06-prototypes-oop-generics.md), [Type modeling](./11-type-modeling.md) |
| 40 — TS functions | [Functions](./05-functions-scope-closures.md) |
| 41 — Callbacks, Node types, Promises | [Errors & async](./07-errors-async.md), [Type modeling](./11-type-modeling.md) |
| 42 — Networking | [Networking](./01-networking.md) |
| 43 — OSI and URL journey | [Networking](./01-networking.md) |
| 44 — Backend, API, HTTP | [Networking](./01-networking.md), [Lab](./17-engineering-lab.md) |
| 45 — Fetch | [Networking](./01-networking.md), [Lab](./17-engineering-lab.md) |

المصفوفة تغطي العناوين الـ 45 بوصفها مواضيع، لا إثباتًا أن كل جملة أو مثال في التفريغ الأصلي نُقل حرفيًا. أضفنا في كل فصل تصحيحات عند وجود تعميم أو قيد متعلق بالإصدار.

## 03. Original Backend Engineering Foundations curriculum

كانت وثيقة Overview القديمة تتضمن تسعة محاور. يحتفظ القسم بتلك الخطة، لكن ليس كل محور له مادة تفصيلية في المصدر.

| Axis | Scope from source | Status in this edition |
| --- | --- | --- |
| TypeScript | Lifecycle, setup, types, ESM/CJS, functions, generics, promises | موثق في 02–12 |
| OOP | Classes, objects, encapsulation, inheritance, polymorphism, abstraction, composition | الأساس موثق في 06؛ تطبيق الأنماط المتقدمة لاحقًا |
| SOLID | SRP, OCP, LSP, ISP, DIP | عنوان خطة؛ ليس كورسًا مفصلًا في المصدر |
| Clean Architecture | Domain, Application, Infrastructure, Presentation, dependency rule, DI, repository | عنوان خطة |
| DDD | Domain model, Entities, Value Objects, Aggregates, Domain Events | عنوان خطة |
| Backend Development | Node, Express, middleware, result/error handling, DI, repositories, query builder | Node وHTTP موثقان؛ Express وأنماطه لاحقًا |
| Database Engineering | Fundamentals, integration, pools, transactions, migrations, ORM, query builders, data access | عنوان خطة؛ JSON/files ليسا بديلًا عن Database |
| Authentication & Security | AuthN/AuthZ, sessions, JWT, OAuth 2.0, RBAC, best practices | Crypto foundations موثقة؛ نظام Auth لاحقًا |
| API Design | REST, methods, status, naming, responses, errors | HTTP والفكرة الأساسية في 01 و17؛ التصميم الإنتاجي لاحقًا |

لا نملأ العناوين المؤجلة بمحتوى منسوب إلى مصدر لا يدعمها. عند دراسة كل محور نضيف صفحة أو أكثر داخل هذا المجلد وفق الحاجة، بنفس معيار التوثيق، دون تغيير الهوية أو المنصة.

## 04. Documentation conventions

- الشرح بالعربية مع المصطلحات الإنجليزية، وأمثلة TypeScript. JavaScript output يذكر فقط لفهم Runtime وCompiler؛ ملفات JSON وShell ليست لغة تطبيق.
- من كل موضوع: Concept → Mechanism → Implementation → Engineering Perspective، مع تخصيص البنية وفق نوع الموضوع. الفصول التي كانت مكتملة في المصدر تحتفظ بتسلسلها الداخلي والأسئلة.
- توضح مربعات Engineering corrections حدود النماذج الذهنية والسلوكيات المتغيرة. الأمثلة المتعمدة لشرح أخطاء الأنواع لا يفترض أن تنجح في Type Checking.
- المخططات PNG محلية ضمن `assets/` لتجنب إضافة Mermaid theme أو تغيير Docusaurus Configuration. بعضها إعادة صياغة لتسلسل Mermaid الأصلي بصريًا.
- المصادر الرسمية داخل كل فصل. فحص الروابط المحلية والبنية وSyntax ليس ضمانًا لتشغيل كل snippet أو البناء الكامل للموقع.

## 05. Continuing the repository

عند إضافة درس جديد استخدم Markdown Front Matter و`sidebar_position` و`title`. اتبع الترتيب القائم، واستخدم روابط نسبية للصفحات والصور. اختبر من جذر مشروع التوثيق:

```bash
npm run check
npm run build
```

ثم راجع التعديلات وارفعها إلى `main` بعد نجاح البناء. راجع [Docusaurus Markdown](https://docusaurus.io/docs/markdown-features) و[Sidebar categories](https://docusaurus.io/docs/sidebar/autogenerated) لخصائص الموقع.

## 06. Validation record

- نجح `npm run check` بعد دمج القسم في نسخة مؤقتة من مشروع V4: 30 معرّف وثيقة فريدًا، Category targets، Routes، Config guards وLockfile.
- تحققنا من Front Matter وتسلسل sidebar_position وملفات الصور والروابط المحلية وإغلاق Code fences وAdmonitions.
- نجح TypeScript syntax transpilation لـ 129 snippet منفصلة. لا يعني ذلك نجاح Type Checking أو التشغيل لكل مثال، وبعض الأمثلة تتعمد Type Errors لشرح المفهوم.
- تم تجميع مختبر HTTP في الفصل 17 بـ `strict` وتشغيله على Node.js 22.16.0 في بيئة الاختبار؛ نجحت ثماني حالات HTTP (200، 201، 400 لنوع غير صالح وJSON غير صالح، 404، 405، 413، 415).
- لم يكتمل Docusaurus Production Build لأن `npm ci --offline` واجه ENOTCACHED. الاختبار النهائي على بيئتك باستخدام `npm run build`. لم يجر اختبار Commander/Inquirer بتثبيت اعتمادياتهما، ولا الادعاء بأن كل رابط خارجي قد اختبر.
