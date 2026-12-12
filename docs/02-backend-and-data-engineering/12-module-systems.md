---
title: "Node.js Module Systems"
sidebar_label: "Node.js Module Systems"
sidebar_position: 13
description: "Node.js Module Systems"
---

**SPRINT 02 / NODE.JS ENGINEERING**

المصدر: الموضوع 23 من تفريغ الدفتر، وModule-Related Properties من وثيقة TypeScript السابقة. هذه الصفحة توحد ESM وCommonJS مع أمثلة TypeScript بدل أمثلة JavaScript الأصلية.

## 01. Understanding modules

الـ Module وحدة كود ذات نطاق خاص، تصدر Public API وتخفي التفاصيل غير المصدرة. الـ Package وحدة توزيع تحتوي Module واحدًا أو أكثر وMetadata (عادة `package.json`). الـ Library مجموعة وظائف يمكن للتطبيق استخدامها؛ والـ Framework قد يحدد بنية وطريقة تشغيل التطبيق. يساعد تقسيم المسؤوليات على تقليل الاعتماد غير الضروري، لكن الملف وحده لا يضمن SRP.

| Module kind | Example | Resolution |
| --- | --- | --- |
| Built-in | `node:fs`, `node:path`, `node:http`, `node:dns`, `node:os` | جزء من Node |
| Local | `./math.js` في TypeScript compiled ESM | مسار نسبي |
| Third-party | `commander` | Package resolution |

`process` Global وله Module باسم `node:process`. REPL بيئة تفاعلية و`node:repl` Module يديرها. لا تحتاج تثبيت الحزم المدمجة.

## 02. Module lifecycle

```text
Import / require
       |
       v
Resolve specifier -> locate module -> load / link
       |
       v
Evaluate module body -> expose exports -> cache by module identity
       |
       v
Consumers use exported values / bindings
```

CommonJS يحمّل عادةً بالتزامن، ويشغّل الوحدة عند أول `require` ثم يحفظ `module.exports` في `require.cache` بحسب resolved filename. ESM يربط الوحدات قبل Evaluation، ويدعم Live Bindings وTop-level await، وله cache خاص مبني على URL. Circular dependencies قد تعطي exports غير مكتملة في CJS أو TDZ في ESM. ليس كل استيراد نسخة جديدة من الكائن: المستهلكون في نفس الـ Process قد يشتركون في المرجع. Processes منفصلة لا تشترك في Heap، وأحيانًا تحميل Module من عناوين مختلفة ينتج هويات منفصلة.

## 03. ES Modules — recommended project baseline

اعمل في مشروع المختبر الموضح في [TypeScript Engineering & Project Setup](./09-typescript-project-setup.md). استخدم `"type": "module"` و`"module": "NodeNext"` و`"moduleResolution": "NodeNext"`. اختر `.js` في Relative import عند استهداف JavaScript المُصدَرة بواسطة `tsc`؛ الملف المصدر هو `.ts`. عند تشغيل TS مباشرةً دون Emit تختلف قواعد الامتدادات، فلا تخلط المسارين.

**src/math.ts**

```typescript
export function add(a: number, b: number): number { return a + b; }
export const PI = Math.PI;
export default function square(n: number): number { return n * n; }
```

**src/main.ts**

```typescript
import square, { add, PI as pi } from /* emitted module path */ "./math.js";
import * as math from /* emitted module path */ "./math.js";
console.log(add(2, 3), square(4), math.PI === pi); // 5 16 true
```

```bash
npm run build
npm start
```

Named export يُستورد باسمه أو Alias. Default export واحد لكل Module. `import type` يوضح أن الاستيراد مخصص للأنواع لا لقيمة Runtime. لا يمكن تعديل Import binding داخل المستهلك، لكن قد يمكن تعديل خصائص object المصدّر.

```typescript
// src/types.ts
export interface Course { id: string; title: string }
```

```typescript
// src/course.ts
import type { Course } from /* type-only module path */ "./types.js";
export const course: Course = { id: "c1", title: "TypeScript" };
```

## 04. CommonJS — interoperability reference

CJS ما زال موجودًا في مشاريع وأدوات Node. في TypeScript استخدم `.cts` لتحديد CommonJS و`.mts` لتحديد ESM بشكل صريح؛ يصدرهما `tsc` كـ `.cjs` و`.mjs`. `module.exports` هو القيمة النهائية المعادة إلى `require`؛ يبدأ `exports` كمرجع لها، لكن `exports = value` يغير المتغير المحلي وليس `module.exports`.

**src/legacy.cts**

```typescript
function greet(name: string): string { return `Hello ${name}`; }
export = { greet };
```

**src/consumer.cts**

```typescript
import legacy = require("./legacy.cjs");
console.log(legacy.greet("Engineer"));
```

```bash
npm run build
node dist/consumer.cjs
```

Node يلف ملفات CJS قبل Evaluation بدالة تتلقى `exports`, `require`, `module`, `__filename`, `__dirname`. لا يوجد هذا الـ Wrapper نفسه في ESM. في ESM استخدم `import.meta.url` مع `fileURLToPath` و`dirname` عندما تحتاج مسار الوحدة. الـ `require.cache` مخصص لـ CJS ولا يمثل ESM cache. التوافق بين CJS وESM يعتمد إصدار Node وTop-level await، ولذلك لا تفترض أن كل `require()` قادر على تحميل أي ESM.

```typescript
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
const filename = fileURLToPath(import.meta.url);
console.log(dirname(filename));
```

## 05. Package entrypoints & native bindings

- `type` يحدد تفسير `.js` ضمن Package scope؛ `.cjs` و`.mjs` صريحة.
- `main` entry point قديم للحزمة؛ `exports` يحدد الواجهات العامة والمسارات الفرعية وقد يفرق بين `import` و`require`.
- `imports` aliases داخل الحزمة تبدأ بـ `#`. لا تفترض أن `paths` في tsconfig يعيد كتابة imports عند Emit؛ يجب أن يدعم Runtime المسار أيضًا.
- `module` حقل تستعمله بعض Bundlers، وليس معيار Node الأساسي لحل `import`.

الـ Native Binding جسر بين JavaScript وC/C++ أو مكونات Node الداخلية. مثلاً استدعاء `readFile` يمر عبر Node إلى آليات OS وlibuv. هذا مختلف عن Lexical Binding (اسم مرتبط بقيمة) وعن `Function.prototype.bind` (ربط this).

## 06. Diagnose module errors

| Error | تحقق من |
| --- | --- |
| `ERR_MODULE_NOT_FOUND` | وجود الملف بعد Emit، الامتداد والمسار، package exports |
| `require is not defined` | هل الملف ESM؟ استخدم import أو `.cts` بحسب الحاجة |
| `Cannot use import statement outside a module` | Package type ومسار التشغيل وCompiler settings |
| `ERR_PACKAGE_PATH_NOT_EXPORTED` | استعمل Public entry point بدل Internal path |

## References

- [Node.js ESM](https://nodejs.org/api/esm.html)
- [Node.js CommonJS](https://nodejs.org/api/modules.html)
- [Node.js Packages](https://nodejs.org/api/packages.html)
- [TypeScript Module Theory](https://www.typescriptlang.org/docs/handbook/modules/theory.html)
