---
title: "Backend & Data Engineering"
sidebar_label: "Backend & Data Engineering"
sidebar_position: 1
description: "Backend & Data Engineering"
---

**THE SYSTEMS ENGINEER / SPRINT 02 / KNOWLEDGE BASE**

مرجع هندسي متكامل لأُسس Backend وData Engineering، يبدأ من الشبكة ورحلة HTTP request، مرورًا بلغة TypeScript وRuntime، وصولًا إلى الوحدات والملفات والـ Streams والأدوات والتعامل مع البيانات بأمان.

![Backend Engineering Atlas](./assets/backend-atlas.png)

:::info[Scope & learning status]
هذا القسم يضم المواد التي درستها سابقًا، بعد إعادة تنظيمها. نشر الوثائق لا يعني إتمام Sprint 02 أو تغيير مسار Sprint 01. تفاصيل الدراسة الزمنية والمشاريع المتقدمة تُعتمد لاحقًا. بعض محاور المصدر القديم لا تتجاوز عناوين خطة؛ موضحة في [Source Map & Curriculum](./18-source-map-curriculum.md).
:::

## Learning outcomes

عند دراسة هذا القسم وتطبيق مختبراته ستتمكن من تتبع انتقال البيانات من العميل إلى الخادم، والتمييز بين اللغة ومحرك التنفيذ وRuntime، وتصميم عقود Types والتحقق من قيم Runtime، وقراءة كود Node.js وفهم Event Loop وI/O، وبناء أدوات وواجهات Backend بسيطة قابلة للفحص.

## 01. Language & network foundations

| # | Reference | Focus |
| --- | --- | --- |
| 01 | [Networking & Web Architecture](./01-networking.md) | OSI, TCP/IP, routing, DNS, TLS, HTTP, fetch |
| 02 | [Language Platform & Runtime](./02-language-runtime-toolchain.md) | ECMAScript, V8, Compiler, Memory, GC |
| 03 | [Values, Types & Operators](./03-values-types-operators.md) | Types, identity, coercion, operators |
| 04 | [Control Flow & Data Structures](./04-control-flow-data-structures.md) | Loops, arrays, objects, copying |
| 05 | [Functions, Scope & Closures](./05-functions-scope-closures.md) | Call stack, lexical scope, functions, callbacks |
| 06 | [Prototypes, OOP & Generics](./06-prototypes-oop-generics.md) | Class design and generic contracts |
| 07 | [Errors & Asynchronous Programming](./07-errors-async.md) | Exceptions, promises, async/await |

## 02. Runtime & project engineering

| # | Reference | Focus |
| --- | --- | --- |
| 08 | [Node.js Runtime & Event Loop](./08-nodejs-runtime.md) | V8, libuv, pool, process |
| 09 | [TypeScript Engineering & Project Setup](./09-typescript-project-setup.md) | Setup, tsc, tsconfig, build, typecheck |
| 10 | [Package & Dependency Engineering](./10-package-dependency-engineering.md) | npm, package.json, SemVer, scripts |
| 11 | [Type Modeling & Language Reference](./11-type-modeling.md) | Bindings, advanced types, utility types, Date |
| 12 | [Node.js Module Systems](./12-module-systems.md) | ESM, CommonJS, resolution, exports |

## 03. Data & applied backend foundations

| # | Reference | Focus |
| --- | --- | --- |
| 13 | [File System, Paths & JSON](./13-file-system-json.md) | Async file I/O, JSON validation |
| 14 | [Buffers, Encoding & Streams](./14-buffers-streams.md) | Binary data, backpressure, pipeline |
| 15 | [CLI Engineering & Developer Tooling](./15-cli-engineering.md) | Process, Commander, Inquirer |
| 16 | [Cryptography & Secure Data Foundations](./16-crypto-foundations.md) | Hashing, KDF, signatures, secrets |
| 17 | [Integrated Backend Engineering Lab](./17-engineering-lab.md) | TypeScript + local HTTP API + verification |
| 18 | [Source Map & Backend Curriculum](./18-source-map-curriculum.md) | Coverage of original notes & next axes |

## Engineering workflow

1. افهم المفهوم والحدود وآلية العمل، لا تحفظ تعريفات فقط.
2. اقرأ المثال وتوقع النتيجة ثم اختبره داخل مشروع TypeScript تجريبي مستقل.
3. راجع Static types وRuntime behavior والأخطاء، واكتب حالات تحقق خاصة بك.
4. أضف التحسينات والاستنتاجات إلى الوثيقة نفسها. استخدم Git لإدارة الإصدارات.

الوثائق ليست تطبيقًا تشغيليًا؛ لا يلزم إنشاء مشروع Backend لتركيبها على موقعك. المختبرات داخل الصفحات اختيارية للتعلم عند الوصول إلى الموضوع. استخدم Node.js 24 LTS أو إصدارًا مدعومًا متوافقًا مع الأدوات، وTypeScript مع `strict: true`. لا تثبت الاعتماديات المذكورة في المختبرات داخل Repository التوثيق.

## Engineering standard

**Maximum Technical Understanding. Minimum Unnecessary Words.**

يركز المرجع على Maintainability وReliability وTestability وSeparation of Concerns وScalability. سيجري توسيع المسار إلى SOLID وClean Architecture وDDD وBackend frameworks وقواعد البيانات والمصادقة وتصميم APIs عندما تتوفر المادة المطلوبة؛ لا نعتمد جدولًا تفصيليًا جديدًا دون مراجعة.
