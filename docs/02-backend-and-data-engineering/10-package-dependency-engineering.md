---
title: "Package & Dependency Engineering"
sidebar_label: "Package & Dependency Engineering"
sidebar_position: 11
description: "Package & Dependency Engineering"
---

**SPRINT 02 / PRACTICAL REFERENCE**

المصدر: قسم Package.json في Engineering Knowledge Base وموضوع 26 من التفريغ. الأوامر داخل مشروع backend تجريبي مستقل، لا داخل مستودع التوثيق.

## 01. Package.json — Package Manifest


> **قسم مستقل:** npm وإدارة المشاريع، package.json وبنية الحقول التي تقرؤها الأدوات.

### Node.js & npm — الأدوات والعلاقة بينها

#### Node.js ليست JavaScript Language

**JavaScript Language** = قواعد اللغة، الأنواع، الصياغة. **JavaScript Runtime** = البيئة التي تنفّذ الكود.

Node.js هي **Runtime Environment** لمحرك **V8** — نفس المحرك في المتصفح — مع APIs إضافية للتعامل مع النظام:

| API | الاستخدام |
|---|---|
| `fs` | التعامل مع الملفات |
| `path` | مسارات الملفات |
| `http` | HTTP Servers/Clients |
| `process` | معلومات العملية والبيئة |

JavaScript في المتصفح والـ Node.js تشتركان في **اللغة** و**V8**، وتختلفان في **APIs المتاحة**:

```text
Browser Runtime = JavaScript Language + V8 + DOM/Web APIs
Node.js Runtime = JavaScript Language + V8 + Node.js APIs
```

:::note[Node.js ليست لغة ولا Framework]

Node.js لا تعني كتابة JavaScript مختلفة — إنها JavaScript في بيئة مختلفة. لو كتبت `console.log("Hello")`، سيُنفَّذ في المتصفح وفي Node.js بنفس النتيجة.


:::

#### npm — Package Manager، لا أكثر

**npm** أداة CLI تُدير الحزم والاعتماديات في مشاريع JavaScript/Node.js. ليست لغة، ولا Runtime، ولا مستودعًا.

**المشكلة التي يحلها:** تخيّل مشروعًا يحتاج إلى Express، PostgreSQL driver، TypeScript، Testing library، وأدوات أخرى. يدير npm:

- البحث عن الحزم وتنزيلها.
- تتبّع اعتمادياتها (Dependencies).
- تثبيت الإصدارات المتوافقة.
- تسجيل كل شيء في `package.json` و`package-lock.json`.
- تشغيل أوامر المشروع (Scripts).

#### ثلاثة عناصر لا تُخلط

| العنصر | الدور |
|---|---|
| **npm CLI** | الأداة (`npm install`, `npm run`, ...) |
| **npm Registry** | المستودع المركزي (`https://registry.npmjs.org/`) |
| **Package** | الحزمة الفعلية التي تُنزَّل |

**تدفق `npm install express`:**

![Engineering diagram — 10-package-dependency-engineering 01](./assets/10-package-dependency-engineering-01.png)

#### Dependency Tree

عندما تنفذ `npm install express`، لا تُثبَّت Express فقط. Express تعتمد على حزم أخرى، وهذه بدورها على غيرها. النتيجة بنية شجرية:

```text
Your Project
├── express (direct dependency)
│   ├── body-parser (transitive)
│   ├── cookie (transitive)
│   └── ...
└── typescript (direct dependency)
```

- **Direct Dependency:** تطلبها مباشرة في `package.json`.
- **Transitive Dependency:** تأتي ضمن اعتماديات الحزم الأخرى.

npm يحل هذه الشجرة، ويحاول اختيار إصدارات متوافقة معًا.

#### node vs npm vs npx

| الأداة | الوظيفة |
|---|---|
| `node` | تشغيل JavaScript عبر Runtime |
| `npm` | إدارة الحزم والـ Scripts |
| `npx` | تشغيل Binary من حزمة محلية (بديل قديم: `npm exec`) |
| `tsc` | TypeScript Compiler (Binary من حزمة `typescript`) |

`npx tsc` يبحث عن `tsc` في `node_modules/.bin` أولًا، لا في `PATH` العام.

#### Local vs Global

| | **Local** | **Global** |
|---|---|---|
| الأمر | `npm install <pkg>` | `npm install -g <pkg>` |
| الموقع | `node_modules/` | بيئة الجهاز |
| السجل | `package.json` | لا يُسجَّل |
| متاح في | المشروع | كل المشاريع |
| الاستخدام | أدوات المشروع | أدوات CLI العامة |

:::tip[القاعدة]

أدوات التطوير (TypeScript, tsx) تُثبَّت **Local** — كل مشروع يستخدم نسخته. Global استثناء ضيق.


:::

`node_modules/.bin/` مجلد يحتوي روابط للأوامر التنفيذية. npm Scripts تضيفه إلى `PATH`، فيستطيع العثور على `tsc` مباشرة.

---

### Windows CMD — أوامر المشروع

| الأمر | الغرض |
|---|---|
| `node -v` / `npm -v` | إصدار الأداة |
| `where node` / `where npm` | مسار الأداة (تشخيص PATH) |
| `cd /d D:\path` | تغيير القرص والمجلد معًا |
| `mkdir folder` | إنشاء مجلد |
| `dir` | عرض المحتويات |
| `tree /f` | شجرة الملفات |
| `echo %CD%` | المسار الحالي |
| `type file.txt` | طباعة محتوى ملف |
| `notepad file.txt` | فتح للتعديل |
| `cls` | تنظيف الشاشة |

:::note[أوامر CMD ليست أوامر Node.js]

`cd`, `dir`, `mkdir` أوامر نظام. `npm` و`node` أدوات منفصلة تستقبل Arguments من CMD.


:::

---

### npm init — تهيئة المشروع

`npm init` ينشئ `package.json` فقط. لا يثبّت حزمًا، لا ينشئ ملفات كود، لا ينشئ مشروعًا كاملًا.

#### Interactive

```bat
npm init
```

يسأل عن: `package name`, `version`, `description`, `entry point`, `test command`, `git repository`, `keywords`, `author`, `license`.

#### Default

```bat
npm init -y
```

يقبل كل الافتراضيات دون أسئلة. النتيجة:

```json
{
    "name": "npm-package-lab",
    "version": "1.0.0",
    "main": "index.js",
    "scripts": {
        "test": "echo \"Error: no test specified\" && exit 1"
    },
    "keywords": [],
    "author": "",
    "license": "ISC"
}
```

:::warning[ما لا يفعله npm init -y]

- لا ينشئ `src/` أو `dist/`.
- لا يثبّت أي حزمة.
- لا ينشئ `node_modules/`.
- لا يكتب كودًا.


:::

#### Initializers

```bat
npm init <initializer>
```

يشغّل أداة أخرى لإنشاء مشروع من قالب (مثل `npm init vite@latest`). أداة Initializer تثبّت ما تحتاجه وتنشئ الملفات. `npm init -y` لا يفعل ذلك — هو فقط ينشئ `package.json`.

---

### package.json — Package Manifest

`package.json` ملف **JSON** يصف المشروع: هويته، اعتمادياته، أوامره، وإعداداته التي تقرؤها أدوات متعددة. **ليس** ملف تشغيل — لا يُنفَّذ، بل تقرؤه أدوات.

#### من يقرؤه؟

| الأداة | ما تقرأه |
|---|---|
| npm | `name`, `version`, `scripts`, `dependencies`, `private`, `files`, `bin`, ... |
| Node.js | `type`, `main`, `exports`, `imports` |
| TypeScript | `types`, `typesVersions` |
| Bundlers | `module`, `browser`, `sideEffects` |

:::note[ليست كل خاصية يقرأها Node.js]

`package.json` ملف مشترك بين عدة أدوات. `module` ليس حقلًا رسميًا في Node.js — هو Convention لـ Bundlers. `sideEffects` لا يقرأه Node.js — يقرأه Webpack/Rollup.


:::

#### قواعد JSON

| القاعدة | صحيح | خاطئ |
|---|---|---|
| مفاتيح بين `"..."` | `"name": "x"` | `name: "x"` |
| لا Trailing Commas | `{"a": 1}` | `{"a": 1,}` |
| لا تعليقات | — | `// comment` |
| لا Single Quotes | `"name"` | `'name'` |

:::warning[خطأ JSON يعطّل المشروع]

npm قد يفشل بصمت عند وجود خطأ. إذا فشل `npm install` بلا رسالة واضحة، تحقق من صحة JSON أولًا.


:::

#### مثال واقعي

```json
{
    "name": "npm-package-lab",
    "version": "1.0.0",
    "private": true,
    "description": "A learning project for npm and package.json",
    "license": "UNLICENSED",
    "type": "commonjs",
    "scripts": {
        "start": "node src/main.js",
        "check": "node --check src/main.js"
    },
    "dependencies": {},
    "devDependencies": {}
}
```

:::note[لا تضف كل الحقول في كل مشروع]

`package.json` بسيط في مشروع تطبيقي، وأكثر تفصيلًا في مكتبة تُنشر على Registry. أضف ما تحتاجه فقط.


:::

---

### Dependencies — الأنواع والمتى نستخدم كل نوع

#### dependencies — Runtime

حزم يحتاجها **التطبيق أثناء التشغيل**.

```bat
npm install express
```

```json
{ "dependencies": { "express": "^5.0.0" } }
```

أمثلة: `express`, `pg`, `bcrypt`, `zod`. تبقى في صورة الإنتاج.

#### devDependencies — Development Only

أدوات التطوير والبناء والاختبار. **لا يحتاجها Runtime**.

```bat
npm install -D typescript tsx @types/node
```

```json
{ "devDependencies": { "typescript": "^5.0.0", "tsx": "^4.0.0" } }
```

:::note[لماذا TypeScript في devDependencies؟]

TypeScript يفحص ويحوّل `.ts` إلى `.js` أثناء البناء. بعد التحويل، التطبيق يعمل بـ TypeScript مباشرة. وجود TypeScript Compiler في صورة الإنتاج بحجم مئات الميغابايتات لا يخدم Runtime.


:::

**استبعاد devDependencies في الإنتاج:**

```bat
npm install --omit=dev
npm ci --omit=dev
```

أو ضبط `NODE_ENV=production` في بيئات CI/CD.

#### peerDependencies — للمكتبات والـ Plugins

تحدد حزمة **يوفرها المشروع المستهلك**، وليس المشروع نفسه:

```json
{ "peerDependencies": { "react": "^19.0.0" } }
```

**لماذا peer وليس regular dependency؟**

- **Regular dep:** تثبّت نسختها الخاصة → قد يوجد React مرتين في التطبيق → يكسر Hooks والـ Context.
- **Peer dep:** تطلب من المستهلك توفير نسخة واحدة مشتركة.

:::warning[من npm 7: peer يُثبَّت تلقائيًا]

npm 7+ يحاول تثبيت Peer Dependencies. عند تعارض الإصدارات يفشل التثبيت بـ `ERESOLVE`.

`--legacy-peer-deps` يعيد سلوك npm 6 (تحذير دون تثبيت) — **حل مؤقت**، ليس قاعدة دائمة.


:::

#### optionalDependencies

تبعيات يمكن أن يفشل تثبيتها دون إفشال المشروع:

```json
{ "optionalDependencies": { "fsevents": "^2.0.0" } }
```

شائع للحزم الخاصة بمنصة (مثل `fsevents` على macOS فقط). التطبيق مسؤول عن التعامل مع عدم توفرها في Runtime.

#### peerDependenciesMeta & bundleDependencies & overrides

| الحقل | الوظيفة |
|---|---|
| `peerDependenciesMeta` | Metadata إضافية، أهمها `optional: true` لجعل Peer اختيارية |
| `bundleDependencies` | حزم تُضمَّن داخل Tarball عند النشر (حالات خاصة) |
| `overrides` | فرض إصدار على تبعيات متداخلة لحل تعارضات |

```json
{
    "overrides": {
        "some-package": "2.0.0"
    }
}
```

`overrides` يُقرأ من `package.json` الجذر للمشروع، ويؤثر على Dependency Tree كاملًا.

---

### Semantic Versioning & Dependency Ranges

#### الصيغة

```text
MAJOR.MINOR.PATCH
```

| الجزء | المعنى |
|---|---|
| MAJOR | تغييرات كاسرة (Breaking Changes) |
| MINOR | إضافات متوافقة |
| PATCH | إصلاحات متوافقة |

#### النطاقات الأكثر استخدامًا

| الصيغة | النطاق | ملاحظة |
|---|---|---|
| `1.2.3` | `1.2.3` فقط | Exact |
| `^1.2.3` | `>=1.2.3 <2.0.0` | Minor + Patch ضمن Major |
| `~1.2.3` | `>=1.2.3 <1.3.0` | Patch ضمن Minor |
| `1.x` | `>=1.0.0 <2.0.0` | أي Minor/Patch ضمن Major 1 |
| `1.2.x` | `>=1.2.0 <1.3.0` | أي Patch ضمن Minor 1.2 |
| `>=1.2.3` | `1.2.3` أو أعلى | حسب باقي النطاق |
| `*` | أي إصدار | Wildcard |

:::warning[سلوك خاص لـ `^0.x.y`]

`^0.2.3` **لا** يعني `>=0.2.3 <1.0.0`. لأن `0.x` تعني API غير مستقر:

```text
^0.2.3  →  >=0.2.3 <0.3.0
```

عندما تصل إلى `1.0.0`، يتصرف `^1.0.0` كالمعتاد (`<2.0.0`).


:::

#### النطاق ≠ ما يُثبَّت

:::note[النطاق ليس وعدًا بالإصدار]

`^1.2.3` نطاق، ليس إصدارًا. ما يُثبَّت فعليًا يعتمد على:
- `package-lock.json` (إن وُجد).
- عملية Dependency Resolution.
- توفّر الإصدارات في Registry.

بدونهذه الطبقة، قد يُثبَّت `1.2.3` على جهاز و`1.9.0` على آخر. لهذا يوجد Lock File.


:::

#### Dist-Tags

`latest`, `next`, `beta` وسوم تشير إلى إصدارات محددة، يحددها الناشر:

```bat
npm install pkg@latest
```

`latest` ليس `*`. `*` نطاق يقبل أي إصدار. `latest` وسم يحدده الناشر — يشير عادةً إلى أحدث Stable، لكن ليس دائمًا.

---

### npm Scripts

أوامر مختصرة تُعرَّف في `package.json` وتُنفَّذ بـ `npm run <name>`.

```json
{
    "scripts": {
        "dev": "node --watch src/main.js",
        "build": "tsc",
        "typecheck": "tsc --noEmit",
        "start": "node dist/main.js",
        "test": "node --test"
    }
}
```

**التشغيل:**

```bat
npm run dev
npm run build
npm start          # start له اختصار
npm test           # test له اختصار
```

`start` و`test` فقط لهما اختصار — باقي الأسماء تحتاج `npm run`.

#### لماذا لا نحتاج npx داخل Scripts؟

عند تنفيذ أي Script، يضيف npm مسار `node_modules/.bin` إلى `PATH`. لذلك:

```json
{ "scripts": { "build": "tsc" } }
```

يعمل مباشرة.

#### تمرير Arguments

```bat
npm run build -- --watch
```

`--` يفصل Arguments الخاصة بـ npm عن Arguments التي تمرر للأمر الداخلي.

#### Lifecycle Scripts

| Script | متى يعمل |
|---|---|
| `pre<script>` | قبل السكربت |
| `post<script>` | بعد السكربت |
| `prepare` | قبل النشر + بعد `npm install` محليًا |
| `prepublishOnly` | قبل النشر فقط |
| `preinstall` / `install` / `postinstall` | حول تثبيت الحزمة |

`npm run build` ينفّذ: `prebuild` → `build` → `postbuild`.

:::warning[Install Scripts سطح هجوم]

`preinstall`, `install`, `postinstall` تُنفَّذ تلقائيًا عند تثبيت الحزمة. بعض الحزم تستخدمها لبناء Native modules أو إعداد أشياء. لا تُثبّت حزمًا مجهولة دون مراجعة سبب حاجتها إلى Install Scripts.


:::

---

### package-lock.json, node_modules & npm ci

#### النظام الثلاثي

| الملف | ما يعنيه |
|---|---|
| `package.json` | **ما نطلبه** — نطاقات، Scripts، إعدادات |
| `package-lock.json` | **ما تم حله وتثبيته بدقة** — كل حزمة، إصدارها، مصدرها، hash التحقق |
| `node_modules/` | **الملفات المثبتة فعليًا** |

#### node_modules

- ينشئه npm عند التثبيت.
- يحتوي كل حزمة، بما فيها Transitive Dependencies.
- **Nested Dependencies:** يمكن أن تحتوي `node_modules/a/node_modules/b` على إصدار مختلف عن `node_modules/b`، لحل تعارضات الإصدارات.

:::warning[لا تعدّل node_modules يدويًا]

أي تعديل يُفقد عند `npm install` أو `npm ci`. **ولا يُرفع إلى Git** — يُعاد توليده من `package.json` + `package-lock.json`.


:::

#### package-lock.json

يسجل:
- كل حزمة في الشجرة (Direct وTransitive).
- الإصدار الدقيق (Resolved Version) لكل حزمة.
- مصدر التنزيل (Registry URL).
- Integrity hash لكل حزمة.

**هدفه:** Reproducible Installations — نفس الشجرة على كل جهاز وفي كل بيئة CI/CD.

**يُرفع إلى Git:** نعم، في التطبيقات. إنه ما يجعل `npm ci` يعمل ويضمن نفس التثبيت.

#### npm install vs npm ci

| الجانب | `npm install` | `npm ci` |
|---|---|---|
| يتطلب Lock File | لا (ينشئه) | **نعم** (يفشل بدونه) |
| يُعدّل Lock File | نعم، عند الحاجة | **لا** |
| يحذف `node_modules` أولًا | لا | **نعم** |
| يثبّت المشروع كاملًا | لا (يمكنه إضافة حزمة) | نعم |
| الاستخدام | التطوير اليومي | CI/CD، Docker، Production |

:::tip[القاعدة العملية]

**`npm install`** في التطوير (إضافة/تحديث). **`npm ci`** في أي بيئة آلية لضمان تطابق تام مع Lock File.

أي Flag مؤثر على شكل الشجرة (مثل `--omit=dev`) يحتاج إعادته مع `npm ci`. `.npmrc` يساعد على توحيد هذه الإعدادات عبر البيئات.


:::

---

### Module-Related Properties — type, main, exports, imports

الحقول التي يقرأها Node.js فعليًا. الخطأ فيها يُنتج أخطاء غامضة في الاستيراد.

#### type

```json
{ "type": "commonjs" }
```

أو:

```json
{ "type": "module" }
```

يحدد تفسير ملفات `.js` داخل نطاق الحزمة:

| الامتداد / الإعداد | نظام الوحدة |
|---|---|
| `.mjs` | ESM دائمًا |
| `.cjs` | CommonJS دائمًا |
| `.js` + `"type": "module"` | ESM |
| `.js` + `"type": "commonjs"` أو غياب `type` | CommonJS |

:::warning[type يُطبَّق على الشجرة كلها]

`"type": "module"` يؤثر على كل ملفات `.js` في المجلد وما تحته. لوضع ملف CommonJS داخل مشروع ESM، استخدم `.cjs`.

**توصية:** حدد `type` صراحةً دائمًا — الصراحة تمنع الغموض.


:::

#### main

```json
{ "main": "./dist/index.js" }
```

نقطة الدخول عند `require("pkg")` أو `import "pkg"` من مشروع آخر.

:::warning[main ≠ الملف الذي ينفذه node]

`node dist/main.js` لا يقرأ `main` — حددت الملف صراحةً.

`main` للمستهلكين فقط. الخلط بينهما من أكثر الأخطاء شيوعًا.


:::

#### exports

يحل محل `main` في الحزم الحديثة، ويوفر:

1. **Subpath exports:** مداخل متعددة بأسماء معلنة.
2. **Package encapsulation:** منع الوصول إلى مسارات غير مصرح بها.
3. **Conditional exports:** مدخل مختلف حسب طريقة الاستيراد.

```json
{
    "exports": {
        ".": "./dist/index.js",
        "./utils": "./dist/utils.js"
    }
}
```

المستهلك يستطيع `import "pkg"` و`import "pkg/utils"` فقط.

**Conditional:**

```json
{
    "exports": {
        ".": {
            "import": "./dist/index.js",
            "require": "./dist/index.cjs"
        }
    }
}
```

:::note[exports > main]

عند وجود `exports`، تكون له الأولوية على `main` في إصدارات Node.js الداعمة.


:::

#### imports

على عكس `exports` (للمستهلكين الخارجيين)، `imports` تحدد Map لمسارات **داخلية** تستخدمها الحزمة نفسها:

```json
{
    "imports": {
        "#utils": "./src/utils.js",
        "#config": "./src/config.js"
    }
}
```

```typescript
import { helper } from "#utils";
```

المفاتيح **يجب** أن تبدأ بـ `#`. بديل نظيف للمسارات النسبية الطويلة.

---

### Additional Properties & Fields Read by Other Tools

| Property | من يقرأه | الوظيفة |
|---|---|---|
| `private: true` | npm | يمنع `npm publish` بالخطأ |
| `files` | npm | الملفات المُضمَّنة عند النشر |
| `bin` | npm | أوامر CLI التي توفرها الحزمة |
| `publishConfig` | npm | إعدادات النشر (registry, access, tag) |
| `engines` | npm | إصدارات Node.js/npm المدعومة (تحذيري) |
| `devEngines` | npm | بيئة التطوير المتوقعة |
| `os`, `cpu`, `libc` | npm | التوافق مع منصة Native Binaries |
| `workspaces` | npm | Monorepos متعددة الحزم |
| `types` / `typings` | TypeScript | مسار ملفات `.d.ts` |
| `typesVersions` | TypeScript | تعريفات حسب إصدار TS |
| `module` | Bundlers | Entry Point ESM |
| `browser` | Bundlers | بدائل خاصة بالمتصفح |
| `sideEffects` | Bundlers | تلميح Tree Shaking |

:::note[`private: true` لا علاقة له بـ GitHub]

يمنع النشر إلى npm فقط. الريبو يمكن أن يكون Public ويبقى `private: true` في `package.json`.


:::

:::warning[`sideEffects: false` قد يحذف ملفات مهمة]

لو كان ملف يستورد CSS أو polyfill، قد يحذفه Bundler. استخدم:

```json
{ "sideEffects": ["./src/polyfills.js", "*.css"] }
```


:::

---

### npm Configuration & .npmrc

`.npmrc` ملف إعدادات npm. يوجد على ثلاث مستويات:

| المستوى | الموقع | الاستخدام |
|---|---|---|
| Project | `.npmrc` في جذر المشروع | إعدادات مشتركة بين الفريق (تُرفع إلى Git) |
| User | `~/.npmrc` | إعدادات المستخدم الشخصية |
| Global | إعدادات النظام | نادرًا |

**أوامر أساسية:**

```bat
npm config list
npm config get registry
npm config set registry https://registry.npmjs.org/
npm config delete registry
```

:::warning[لا تضع Tokens في .npmrc مرفوع]

أي Token (مثل `//registry.npmjs.org/:_authToken=...`) في `.npmrc` داخل Git = Token مكشوف.


:::

:::note[.npmrc ليس بديلًا عن package.json]

`.npmrc` لإعدادات npm (Registry، Proxy، Auth). `package.json` لوصف المشروع (Metadata، Dependencies، Scripts).


:::

---

### npm Commands — المرجع السريع

**Initialization:**

| الأمر | الوظيفة |
|---|---|
| `npm init` | تهيئة تفاعلية |
| `npm init -y` | تهيئة بالقيم الافتراضية |
| `npm init <initializer>` | تشغيل Initializer |

**Installation:**

| الأمر | الوظيفة |
|---|---|
| `npm install` | تثبيت كل الاعتماديات من `package.json` |
| `npm install express` | إضافة إلى `dependencies` |
| `npm install -D typescript` | إضافة إلى `devDependencies` |
| `npm install -O pkg` | إضافة إلى `optionalDependencies` |
| `npm install express@5.1.0` | إصدار محدد |
| `npm install express@latest` | وسم `latest` |
| `npm install -g typescript` | تثبيت Global |
| `npm install --save-exact pkg` | حفظ الإصدار الدقيق (بدون `^`) |

**Removal & Update:**

| الأمر | الوظيفة |
|---|---|
| `npm uninstall express` | إزالة الحزمة |
| `npm update` | تحديث ضمن النطاقات المعلنة |
| `npm outdated` | عرض الحزم القديمة |

**Inspection:**

| الأمر | الوظيفة |
|---|---|
| `npm list --depth=0` | الحزم المباشرة |
| `npm list` | الشجرة الكاملة |
| `npm explain <pkg>` | سبب وجود حزمة في الشجرة |

**Registry Info:**

| الأمر | الوظيفة |
|---|---|
| `npm view express` | معلومات الحزمة |
| `npm view express version` | أحدث إصدار |
| `npm search express` | بحث |

**Scripts & Execution:**

| الأمر | الوظيفة |
|---|---|
| `npm run` | عرض كل Scripts |
| `npm run build` | تنفيذ Script |
| `npm start` / `npm test` | اختصارات |
| `npm exec -- tsc --version` | تنفيذ Binary |
| `npx tsc --version` | نفس الأمر بصيغة مختصرة |

:::note[npx و npm exec]

`npx` في إصدارات npm الحديثة يُنفّذ عبر `npm exec`. `--` يفصل Arguments الخاصة بـ npm عن Arguments التي تُمرَّر للأمر الداخلي.


:::

**Clean Install:**

```bat
npm ci
```

**Security:**

```bat
npm audit
npm audit fix
```

:::warning[لا تستخدم `npm audit fix --force` دون مراجعة]

قد يُدخل Breaking Changes خارج النطاقات المعلنة، فيكسر الكود.


:::

**Configuration:**

```bat
npm pkg get name
npm pkg get scripts
npm pkg set description="My project"
npm pkg set "scripts.start=node src/main.js"
npm pkg delete scripts.test
```

**Cache & Diagnostics:**

```bat
npm cache verify
npm ping
npm doctor
```

---

### Common Mistakes

| الخطأ | التصحيح |
|---|---|
| اعتبار npm هو Node.js | npm Package Manager، Node.js Runtime |
| اعتبار `npm init` ينشئ تطبيقًا | يُنشئ `package.json` فقط |
| اعتبار `package.json` ملف تشغيل | ملف بيانات تقرؤه أدوات |
| وضع TypeScript في `dependencies` | مكانه `devDependencies` في تطبيقات Backend |
| الخلط بين `main` والملف الذي ينفذه `node` | `main` للمستهلكين، ليس للتنفيذ المباشر |
| الخلط بين `exports` و`imports` | `exports` للخارج، `imports` للداخل |
| الاعتماد على `module` في Node.js | Node.js لا يقرأه — استخدم `exports`/`main` |
| اعتبار `^1.2.3` ضمانًا لإصدار | نطاق — ما يُثبَّت يعتمد على Lock File |
| عدم رفع `package-lock.json` | يُرفع دائمًا |
| رفع `node_modules` إلى Git | لا يُرفع — يُعاد توليده |
| `npm install` في CI/CD | استخدم `npm ci` |
| `--legacy-peer-deps` كقاعدة دائمة | حل مؤقت لتعارضات صعبة |
| `npm audit fix --force` دون مراجعة | قد يكسر الكود |
| `sideEffects: false` عشوائيًا | استخدم مصفوفة لملفات محددة |
| افتراض أن كل Property يقرأها Node.js | كل خاصية لها أداة تقرؤها |

:::note[الخلاصة الهندسية]

`package.json` عقد متعدد الأطراف:

- **npm:** dependencies, scripts, private, files, bin, engines.
- **Node.js:** type, main, exports, imports.
- **TypeScript:** types, typesVersions.
- **Bundlers:** module, browser, sideEffects.

متى أضفت حقلًا، اسأل: **من يقرأه، ولماذا؟**


:::

---

## Official References

**TypeScript**

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [TypeScript Compiler Options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)
- [TypeScript TSConfig Reference](https://www.typescriptlang.org/tsconfig/)

**Node.js**

- [Node.js — TypeScript Support](https://nodejs.org/api/typescript.html)
- [Node.js — Packages](https://nodejs.org/api/packages.html)
- [Node.js — ECMAScript Modules](https://nodejs.org/api/esm.html)
- [Node.js — CommonJS Modules](https://nodejs.org/api/modules.html)

**npm**

- [npm — package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)
- [npm — npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci)
- [npm — Scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts)
