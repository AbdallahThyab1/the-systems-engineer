---
title: "TypeScript Engineering & Project Setup"
sidebar_label: "TypeScript Engineering & Project Setup"
sidebar_position: 10
description: "TypeScript Engineering & Project Setup"
---

**SPRINT 02 / PRACTICAL REFERENCE**

المصدر: TypeScript Documentation من Engineering Knowledge Base. الأمثلة التي تعرض JavaScript الناتجة من Compiler موسومة Output، وليست لغة التنفيذ التي نختارها للمشروع.

## 01. Understanding the Concept

> **الهدف:** بناء الفهم الأساسي للمفاهيم والمصطلحات قبل الدخول في الآليات والتفاصيل.

### Introduction to TypeScript

**JavaScript** هي اللغة التي تُكتب بها سلوكيات البرنامج. وهي **Dynamically Typed**: لا تفرض أنواعًا مسبقة، وتتعامل مع القيم أثناء التنفيذ وفق قواعد التحويل التلقائي (Coercion).

هذا مرن، لكنه يخلق فجوة في المشاريع الكبيرة:

```typescript
function calculatePrice(price: any, quantity: any): number {
    return price * quantity;
}

calculatePrice("20", 3);     // 60 — بسبب Coercion
calculatePrice("Twenty", 3); // NaN — لا شيء أوقف التنفيذ
```

JavaScript لم تمنع تمرير نص لعملية ضرب. الخطأ يظهر فقط في Runtime، بعد أن يكون الكود قد "عمل" بالفعل.

**TypeScript** تعالج هذه الفجوة.

#### التعريف

TypeScript لغة مبنية فوق JavaScript، تضيف إليها **Static Type System** يفحص توافق الأنواع **قبل** التنفيذ.

```typescript
function calculatePrice(price: number, quantity: number): number {
    return price * quantity;
}

calculatePrice(20, 3);       // صحيح
calculatePrice("20", 3);     // Type Error
```

العبارة `price: number` تسمى **Type Annotation** — تصريح يحدد النوع المتوقع. TypeScript تفحص هذه التصريحات قبل التنفيذ، وتُبلّغ عن المخالفات كأخطاء.

:::note[الفرق الجوهري]

JavaScript تتعامل مع الأنواع أثناء التنفيذ. TypeScript تضيف طبقة فحص ساكنة **قبل** التنفيذ.

لكنها لا تستبدل JavaScript Runtime: ما ينفذه Node.js أو المتصفح يبقى JavaScript.


:::

#### النموذج الذهني

JavaScript يمثل خط التنفيذ نفسه — يحدد ما يحدث وكيف. TypeScript طبقة تحقق تُضاف **فوقه**، تفحص توافق الأنواع قبل أن يبدأ التنفيذ:

![Engineering diagram — 09-typescript-project-setup 01](./assets/09-typescript-project-setup-01.png)

الفحص يحدث **قبل** التحويل. الكود الذي يعمل في النهاية هو JavaScript.

#### العلاقة مع JavaScript

TypeScript لا تبدأ من الصفر. تشترك مع JavaScript في:

- Variables · Functions · Objects · Arrays · Classes
- Conditions · Loops · Async/Await · Modules

ثم تضيف مفاهيم مرتبطة بالأنواع فوقها:

- Type Annotations · Interfaces · Type Aliases · Generics · Type Modifiers

بنية الكود لا تتغير؛ ما يُضاف هو وصف أنواع يُمكّن الفحص:

```typescript
interface User {
    id: number;
    name: string;
}

const user: User = { id: 1, name: "Abdallah" };
```

أنت لا تتعلم لغة جديدة منفصلة؛ تتعلم JavaScript مع طبقة أنواع فوقها.

#### Syntactic Superset — المعنى الدقيق

**Syntax** هي قواعد كتابة اللغة: كيف تُكتب التعليمات وتُرتَّب لتكون صحيحة نحويًا.

**Superset** مجموعة تحتوي على مجموعة أخرى، مع عناصر إضافية.

عندما نقول إن TypeScript هي **Syntactic Superset** من JavaScript:

> كل صياغة JavaScript صحيحة نحويًا صحيحة أيضًا في TypeScript، وTypeScript تضيف صياغات إضافية خاصة بها.

أي:

- **JavaScript Syntax ⊂ TypeScript Syntax** (مجموعة جزئية)
- **TypeScript Syntax = JavaScript Syntax + Type Additions**

```typescript
// TypeScript — Type Annotation صريحة بدل implicit any
function greet(name: string): string {
    return "Hello " + name;
}
```

```typescript
// صياغة TypeScript — إضافات نوعية فوق JavaScript
function greet(name: string): string {
    return "Hello " + name;
}
```

التصريحات النوعية لا يفهمها JavaScript Runtime كـ JavaScript عادية. يفهمها TypeScript Compiler، الذي يُحوّلها إلى JavaScript.

#### التمييز الحاسم: Syntax ≠ Types ≠ Runtime

ثلاثة مستويات مستقلة لصحة الكود، لكل منها أداة فحص مختلفة:

| المستوى | السؤال | من يفحصه |
|---|---|---|
| **Syntax** | هل الكود مكتوب وفق قواعد اللغة؟ | Scanner & Parser |
| **Type Checking** | هل استخدام القيم متوافق مع الأنواع؟ | Type Checker |
| **Runtime Behavior** | ماذا يحدث فعليًا عند التنفيذ؟ | JavaScript Runtime |

```typescript
const user = { name: "Abdallah" };
console.log(user.nmae); // خطأ مطبعي مقصود
```

- **Syntax**: صحيحة — قواعد اللغة محترمة.
- **Type Checking**: خطأ — `nmae` غير موجودة على `user`. TypeScript تكتشفه.
- **Runtime**: كـ JavaScript، النتيجة `undefined` بلا تحذير.

:::note[لماذا هذا التمييز مهم؟]

**Syntactic Superset** تتعلق بـ **Syntax** فقط. لا تعني أن كل كود JavaScript سيمر من Type Checker دون أخطاء.

الكود قد يكون JavaScript صالحًا وTypeScript Syntax صالحًا، لكنه يفشل في Type Checking — وهذا هو دور TypeScript الفعلي.


:::

#### Type Erasure — مصير الأنواع

عند التحويل إلى JavaScript:

```typescript
function greet(name: string): string {
    return `Hello ${name}`;
}
```

تصبح:

```text
function greet(name) {
    return `Hello ${name}`;
}
```

`: string` اختفت بالكامل. هذه العملية تسمى **Type Erasure**: إزالة المعلومات النوعية التي لا يحتاجها Runtime.

:::note[مبدأ التصميم]

TypeScript **تحافظ على سلوك JavaScript** أثناء التنفيذ. لا تستبدل Runtime Semantics بقواعد جديدة.

`10 / 0` يبقى `Infinity` — سواء كتبته في `.js` أو `.ts`. TypeScript لا تُقرر أن قسمة الصفر خطأ Runtime.

بعض التراكيب (مثل Regular Enums) قد تولّد JavaScript فعلية — تُشرح في Code Lifecycle.


:::

#### الصورة الكاملة

أربع أفكار محورية يجب أن تثبت:

1. **JavaScript هي الأساس** — TypeScript لا تستبدلها.
2. **TypeScript تضيف Static Type System** — طبقة فحص قبل التنفيذ.
3. **Syntactic Superset**: قبول صياغة JavaScript + إضافة صياغات نوعية جديدة.
4. **لا Runtime جديد** — البرنامج يعمل في النهاية وفق JavaScript Semantics.

:::note[اختبار الفهم]


**1. ماذا يعني أن TypeScript هي Syntactic Superset من JavaScript؟**

قواعد كتابة JavaScript موجودة ضمن TypeScript، وTypeScript تضيف صياغات أخرى. هذا **لا يعني** أن كل كود JavaScript يمر من Type Checker دون أخطاء.

**2. الكود `const user = { name: "Ali" }; console.log(user.nmae);` — ما وصفه الأدق؟**

Syntax صحيحة، لكن TypeScript تكتشف خطأ في اسم الخاصية. Runtime JavaScript سيعيد `undefined` بلا تحذير.

**3. ماذا يحدث لـ `name: string` عند التحويل إلى JavaScript؟**

تُزال باعتبارها Type Annotation — ظاهرة Type Erasure.

**4. هل تعلّم TypeScript يعفي من فهم JavaScript؟**

لا. TypeScript تشترك مع JavaScript في Syntax وسلوك Runtime، والكود الناتج JavaScript فعلي.

**سؤال مفتوح:** لو غيّرت امتداد ملف `.js` إلى `.ts` في مشروع قائم، هل أصبح المشروع TypeScript؟ وهل سيمر من Type Checker دون أخطاء؟

تغيير الامتداد لا يحوّل المشروع إلى TypeScript فعليًا. الكود سيُعامَل كـ TypeScript Syntax، لكنه لم يُصمَّم بأنواع صريحة، وTypeScript ستستنتج بعض الأنواع أو تُبلّغ عن مواضع غير متسقة. التحويل الحقيقي يتطلب إضافة Type Annotations وتصحيح الأنواع — لا مجرد تغيير الامتداد.


:::

### Compile Time vs Runtime

هذان المصطلحان يمثلان مرحلتين مختلفتين في حياة كل برنامج TypeScript، ولكل منهما أداة مختلفة وأسئلة مختلفة يجيب عنها.

#### النموذج الذهني: عالمان منفصلان

- **Compile Time:** مرحلة **فحص** البرنامج. ماذا كتبنا؟ هل الكود متوافق مع القواعد والأنواع المعروفة؟
- **Runtime:** مرحلة **تشغيل** البرنامج. ماذا يحدث فعليًا عندما تُنفَّذ التعليمات وتصل البيانات الحقيقية؟

الفرق الجوهري: الأول يتعامل مع **معلومات نعرفها من الكود**، والثاني يتعامل مع **أحداث تحدث فعليًا**.

#### Compile Time

**Compile Time** هي المرحلة التي يعالج فيها **TypeScript Compiler (`tsc`)** الكود قبل التنفيذ. وظيفته ليست تشغيل البرنامج، بل تحليله وفحصه وتجهيزه.

العمليات الأساسية داخل `tsc`:

![Engineering diagram — 09-typescript-project-setup 02](./assets/09-typescript-project-setup-02.png)

هذه العمليات الأربع هي ما يجعل `tsc` يفهم الكود بدل التعامل معه كنص عادي.

**أنواع الأخطاء المكتشفة في Compile Time:**

| النوع | المعنى | مثال |
|---|---|---|
| **Syntax Error** | مخالفة قواعد الكتابة | `const age = ;` |
| **Type Error** | عدم توافق الأنواع | `const age: number = "Twenty"` |
| **Compilation Diagnostics** | رسائل التشخيص من التحليل والفحص | يشمل النوعين السابقين |

Compile Time أوسع من Type Checking: يشمل Parsing وBinding أيضًا.

```typescript
const age: number = "Twenty";
// Type Error — يُكتشف قبل التنفيذ
```

:::note[Compile Time ليست لحظة واحدة]

Compile Time لا تعني "بعد الانتهاء من الكتابة". فحص الأنواع يحدث أيضًا **أثناء الكتابة** في VS Code (عبر TypeScript Language Service)، ويحدث عند `npx tsc`، وعند `npx tsc --noEmit` — كلها أشكال من مرحلة المعالجة السابقة للتنفيذ.


:::

#### Runtime

**Runtime** هي المرحلة التي يُنفَّذ فيها الكود فعليًا داخل **Runtime Environment** مثل Node.js أو المتصفح.

ما يحدث في Runtime:

- إنشاء المتغيرات والقيم الفعلية.
- استدعاء الدوال وتنفيذ أجسامها.
- إدارة الذاكرة.
- التعامل مع I/O (ملفات، شبكة، قاعدة بيانات).
- التعامل مع الأخطاء التي تنشأ أثناء التنفيذ.

```typescript
const user: any = null;
console.log(user.name); // TypeError — Runtime Error
```

الكود سليم نحويًا، لكنه يفشل عند التنفيذ لأن `user` قيمتها `null` فعلًا.

#### الفرق الحقيقي: ما نعرفه مقابل ما يحدث

خذ دالة بسيطة:

```typescript
function calculatePrice(price: number): number {
    return price * 2;
}
```

في Compile Time، TypeScript تعرف:

- `price` معلن كـ `number`.
- نتيجة الضرب متوافقة مع `number`.
- الدالة تُرجع `number`.

لكنها **لا تعرف** القيمة الفعلية التي ستصل إلى الدالة مستقبلًا من API أو المستخدم.

في Runtime، عندما تستدعي `calculatePrice(100)`:

- تصل القيمة الفعلية `100`.
- تُنفَّذ العملية الحسابية.
- تُعاد النتيجة `200`.

| السؤال | متى يمكن الإجابة عنه؟ |
|---|---|
| هل Parameter معلن كـ Number؟ | **Compile Time** |
| هل الاستدعاء يمرر قيمة متوافقة؟ | **Compile Time** |
| ما القيمة الفعلية التي وصلت للدالة؟ | **Runtime** |
| هل نجح الاتصال بقاعدة البيانات؟ | **Runtime** |
| هل حدث خطأ بسبب قيمة `null` فعلية؟ | **Runtime** |

#### الاستثناء الخطير: `any` وتجاوز Type Checking

استخدام `any` يفتح ثغرة بين المرحلتين:

```typescript
const user: any = null;
console.log(user.name); // يمر من Type Checking — يفشل في Runtime
```

TypeScript لا تمنع الوصول إلى `name` لأن `user` من النوع `any` — تجاوز الفحص. لكن Runtime يفشل فورًا بـ **TypeError** لأن `null` لا يملك خصائص.

**القاعدة:** نجاح Type Checking لا يضمن نجاح Runtime.

#### تمييز مهم: TypeScript Compilation ≠ JavaScript JIT Compilation

قد تسمع أن JavaScript لغة Interpreted. هذا تبسيط غير دقيق.

محركات JavaScript الحديثة (مثل **V8**) تستخدم **JIT (Just-In-Time) Compilation**: تُحلّل JavaScript وتُحسّنها وتُترجمها أثناء التنفيذ.

هناك عمليتان منفصلتان باسم "Compilation":

| العملية | ما تفعله | متى تحدث |
|---|---|---|
| **TypeScript Compilation** | فحص الأنواع وتحويل `.ts` إلى `.js` | قبل التشغيل (Compile Time) |
| **JavaScript JIT Compilation** | تحليل JavaScript وتحسينها داخل المحرك | أثناء التشغيل (Runtime) |

TypeScript Compilation تنتهي عند إنتاج `.js`. بعد ذلك يبدأ Runtime، وقد يقوم V8 بعمليات Compilation خاصة به — لكنها **ليست جزءًا** من TypeScript Compiler.

#### Type Erasure: الرابط بين المرحلتين

```typescript
const age: number = 25;
console.log(age);
```

بعد TypeScript Compilation:

```text
const age = 25;
console.log(age);
```

`: number` اختفت. السبب: **Type Erasure** — إزالة المعلومات النوعية التي لا يحتاجها Runtime.

:::note[ما يبقى وما يختفي]

- **Compile Time:** TypeScript تعرف أن `age` من النوع `number`، وتفحص استخدامه.
- **Runtime:** JavaScript تتعامل مع القيمة `25` فقط. لا تعرف بوجود `: number`.

لكن Runtime **لا تزال** تتعامل مع أنواع JavaScript الفعلية (Number, String, Object) — الذي يختفي هو **Static Type System** الخاص بـ TypeScript، وليس الأنواع كليًا.


:::

#### الصورة الكاملة

![Engineering diagram — 09-typescript-project-setup 03](./assets/09-typescript-project-setup-03.png)

:::note[ملاحظة]

هذا المسار التقليدي عند استخدام `tsc`. توجد أدوات تشغّل TypeScript مباشرة (مثل ts-node وtsx) — تُشرح في موضوع إعداد البيئة.


:::

#### خلاصة جوهرية

- **Compile Time:** ما يستطيع Compiler اكتشافه ومعالجته قبل التنفيذ (أنواع، تراكيب، توافق).
- **Runtime:** ما يحدث فعليًا عند تنفيذ التعليمات على قيم حقيقية.

فهم هذا الفرق ضروري لفهم:
- حدود TypeScript (لا يضمن Runtime Safety).
- دور Runtime Validation للبيانات الخارجية.
- لماذا Type Erasure تحذف الأنواع.
- كيف يعمل Node.js وV8 في دورة التنفيذ.

:::note[اختبار الفهم]


**الحالة 1:** `const age: number = "25";`

المشكلة في **Compile Time**. TypeScript تكتشف عدم توافق `string` مع `number` قبل التنفيذ.

**الحالة 2:** `const user: any = null; console.log(user.name);`

يمر من Type Checking بسبب `any` (تجاوز الفحص). يفشل في **Runtime** بـ TypeError لأن `null.name` غير صالح.

**الحالة 3:** `function add(a: number, b: number): number { return a + b; } console.log(add(10, 20));`

- **Compile Time:** التحقق من أن `a`, `b` من النوع `number`، وأن الإرجاع `number`. لا أخطاء.
- **Runtime:** وصول القيم الفعلية `10` و`20`، تنفيذ `a + b` = `30`، طباعتها.

**الحالة 4:** هل يمكن أن يكون البرنامج صحيحًا في Type Checking لكنه يفشل في Runtime؟

نعم. مثال: استدعاء API خارجي يُعيد بنية مختلفة عن المتوقع، أو قيمة اختيارية `undefined` نصل إلى خاصية فيها، أو فشل قراءة ملف. TypeScript يعرف فقط ما أعلنته من أنواع، ولا يتحقق من البيانات الخارجية في Runtime.


:::

---

## 02. Implementation & Practical Usage

> **الهدف:** تحويل الفهم إلى تطبيق عملي.

### Environment Setup & First TypeScript Project

هذا القسم يبني مشروع TypeScript فعليًا على Windows باستخدام CMD، بشرح كل أداة وأمر قبل تنفيذه، وصولًا إلى مشروع يعمل ويُنفّذ عبر Node.js.

#### الأدوات الثلاث: من يفعل ماذا؟

قبل كتابة أي أمر، يجب التمييز بين ثلاث أدوات لا تُخلط وظائفها:

| الأداة | الدور |
|---|---|
| **Node.js** | Runtime Environment — يُشغّل JavaScript خارج المتصفح، ويوفر APIs مثل `fs`, `http`, `path` |
| **npm** | Package Manager — يُثبّت الحزم، ويُدير الاعتماديات، ويُشغّل Scripts المشروع |
| **TypeScript** | اللغة وCompiler — يفحص الأنواع ويُحوّل `.ts` إلى `.js` |

**Node.js** ليست لغة جديدة ولا Framework. هي V8 Engine مع APIs إضافية للتعامل مع نظام التشغيل والشبكة والملفات. هذا ما يجعل JavaScript قابلة لبناء Backend.

:::note[Node.js ليست JavaScript Language]

JavaScript Language وV8 Engine موجودان في المتصفح أيضًا. ما تُضيفه Node.js هو **APIs النظام** التي لا يحتاجها المتصفح (fs, http, process) — وليس قواعد اللغة نفسها.


:::

**npm** أداة CLI وليس مستودعًا. المستودع المركزي الذي تنزّل منه الحزم يُسمى **npm Registry**. عندما تنفذ `npm install typescript`، يتصل npm بـ Registry، ينزّل الحزمة واعتمادياتها، يثبتها في `node_modules/`، ويُسجّلها في `package.json`.

#### التحقق من البيئة قبل البدء

افتح CMD جديدًا، ونفّذ:

```bat
node -v
```

**الغرض:** عرض إصدار Node.js. **التركيب:** `node` يشغّل CLI، `-v` اختصار `--version`. **النتيجة المتوقعة:** رقم إصدار مثل `v24.13.1`. إن ظهر `'node' is not recognized`، فإما Node.js غير مثبت، أو مساره غير مضاف إلى `PATH`.

```bat
npm -v
```

**الغرض:** عرض إصدار npm. يُثبَّت مع Node.js عادةً، لكنه أداة منفصلة.

```bat
where node
where npm
```

**الغرض:** عرض مسار كل أداة. مفيد لتشخيص مشاكل `PATH`.

:::tip[فحص أسرع للتشخيص]

إذا فشل أي أمر أعلاه، افتح Windows Installer لـ Node.js، أو تحقق من `PATH` في متغيرات البيئة. لا تُثبّت Node.js مجددًا قبل التأكد من السبب.


:::

#### أوامر CMD الأساسية للتنقل

هذه أوامر Windows CMD، وليست أوامر Node.js أو npm:

| الأمر | الوظيفة |
|---|---|
| `cd folder` | الانتقال إلى مجلد داخل نفس القرص |
| `cd /d D:\path` | تغيير القرص والمجلد معًا — مفيد عند التنقل بين C: وD: |
| `mkdir folder` | إنشاء مجلد (لا يُنشئ مشروعًا) |
| `dir` | عرض محتويات المجلد الحالي |
| `tree /f` | عرض شجرة المجلدات والملفات |
| `echo %CD%` | عرض المسار الحالي |
| `notepad file.ts` | فتح ملف للتعديل أو إنشاؤه |
| `cls` | مسح شاشة CMD فقط (لا يحذف ملفات) |

#### إنشاء المشروع من الصفر

المسار المعتمد في هذا الدليل:

```bat
cd /d D:\software-engineering
mkdir typescript-learning
cd typescript-learning
```

**تحقق:**

```bat
echo %CD%
```

**النتيجة المتوقعة:**

```text
D:\software-engineering\typescript-learning
```

#### تهيئة المشروع: `npm init -y`

```bat
npm init -y
```

**الغرض:** إنشاء `package.json` أولي. **التركيب:** `init` يُهيّئ مشروع npm، `-y` يقبل القيم الافتراضية دون أسئلة تفاعلية. **النتيجة:** يُنشأ `package.json` يحتوي `name`, `version: "1.0.0"`, `main`, `scripts`, `keywords`, `author`, `license`.

:::warning[`npm init` لا يُثبّت TypeScript ولا يُنشئ ملفات الكود]

هو فقط يُهيّئ ملف تعريف المشروع. تثبيت الأدوات وإنشاء `src/` خطوتان منفصلتان.


:::

#### تثبيت TypeScript محليًا

```bat
npm install -D typescript @types/node
```

**التركيب:** `install` يثبّت الحزمة؛ `-D` (اختصار `--save-dev`) يضيفها إلى `devDependencies` بدل `dependencies`.

**لماذا `-D`؟** لأن TypeScript أداة تطوير وبناء، لا يحتاجها التطبيق في Runtime بعد البناء — ملفات JavaScript الناتجة تعمل مباشرة على Node.js.

**ما يحدث عند التنفيذ:**

1. يتصل npm بـ Registry.
2. يبحث عن الحزمة ويحل اعتمادياتها.
3. ينزّل الملفات إلى `node_modules/`.
4. يُسجّل الحزمة في `package.json`.
5. يُنشئ أو يحدّث `package-lock.json`.

**النتيجة:**

```text
typescript-learning/
├── node_modules/
├── package.json
└── package-lock.json
```

**التحقق:**

```bat
npx tsc --version
```

**النتيجة المتوقعة:** رقم إصدار TypeScript.

:::note[لماذا تثبيت محلي وليس Global؟]

`npm install -g typescript` يُثبّت نسخة واحدة على مستوى الجهاز. هذا يخلق مشكلة عند العمل على مشاريع بأدوات مختلفة الإصدارات. التثبيت المحلي يضمن أن كل مشروع يستخدم نسخته الخاصة — وهذا هو الأسلوب الموصى به في وثائق TypeScript الرسمية.


:::

#### `npx` و`tsc`: العلاقة

- **`npx`** أداة لتشغيل Package Binaries (الأوامر التي توفرها الحزم المثبتة).
- **`tsc`** Binary يُوفّره TypeScript، ويمثل TypeScript Compiler.

**تسلسل الوصول:**

```text
npm install typescript
       ↓
node_modules/typescript/
       ↓
Binary: tsc
       ↓
npx tsc → TypeScript Compiler
```

عند التنفيذ، يبحث `npx` عن `tsc` في `node_modules/.bin` أولًا. لا يحتاج إلى تثبيت عام.

#### إنشاء `tsconfig.json`

```bat
npx tsc --init
```

**الغرض:** إنشاء ملف إعدادات Compiler. يُنشئه بأغلب خياراته معلّقة (commented)، ستفتحه وتضبطه في الخطوة التالية.

#### إنشاء ملف الكود الأول

```bat
mkdir src
notepad src\main.ts
```

**`src`** اختصار **Source** — مجلد الكود المصدري. يُفصَل عن `dist` (ملفات الإخراج) لفصل ما تكتبه عمّا يولده Compiler.

**محتوى `src\main.ts`:**

```typescript
const message: string = "Hello from TypeScript";
const currentYear: number = 2026;

console.log(message);
console.log(`Learning year: ${currentYear}`);
```

احفظ وأغلق Notepad.

#### ضبط `tsconfig.json`

```bat
notepad tsconfig.json
```

قبل البناء اضبط نوع الحزمة لـ ESM من CMD:

```bat
npm pkg set type=module
```

استبدل محتواه بهذا:

```json
{
    "compilerOptions": {
        "target": "ES2022",
        "module": "NodeNext",
        "moduleResolution": "NodeNext",
        "types": ["node"],
        "rootDir": "./src",
        "outDir": "./dist",
        "strict": true,
        "noEmitOnError": true
    },
    "include": ["src/**/*.ts", "src/**/*.cts", "src/**/*.mts"],
    "exclude": ["node_modules", "dist"]
}
```

**شرح الخيارات المهمة:**

| الخيار | الوظيفة |
|---|---|
| `target` | إصدار JavaScript الهدف للإخراج |
| `module` | NodeNext يحاكي قواعد ESM/CJS في Node؛ نستخدم package type module |
| `rootDir` | جذر ملفات المصدر — يتحكم في البنية النسبية للإخراج |
| `outDir` | وجهة ملفات الإخراج |
| `strict` | تفعيل مجموعة فحوصات أنواع صارمة |
| `noEmitOnError` | منع توليد الإخراج عند وجود أخطاء |
| `include` | تحديد ملفات المصدر الداخلة في المشروع |
| `exclude` | استبعاد مسارات من اكتشاف `include` |

:::warning[بدون `outDir`، تُولَّد JavaScript بجانب TypeScript]

`outDir` غير محدد افتراضيًا في TypeScript. بدون تحديده، سيظهر `main.js` بجانب `main.ts` داخل `src/` — وهذا يُفقدك فصل المصدر عن الإخراج.


:::

#### البناء: `npx tsc`

```bat
npx tsc
```

**ما يحدث:**

1. `npx` يشغّل `tsc` المحلي.
2. `tsc` يبحث عن `tsconfig.json` ويقرأ إعداداته.
3. يحدد ملفات المصدر عبر `include`.
4. يحلل الكود ويفحص الأنواع.
5. يُولّد JavaScript في `outDir`.

**النتيجة:**

```text
typescript-learning/
├── src/
│   └── main.ts
├── dist/
│   └── main.js    ← لم نكتبه؛ أنتجه tsc
├── node_modules/
├── package.json
├── package-lock.json
└── tsconfig.json
```

**التحقق:** افتح الملف الناتج:

```bat
notepad dist\main.js
```

**الناتج (Type Annotations اختفت — Type Erasure):**

```text
const message = "Hello from TypeScript";
const currentYear = 2026;
console.log(message);
console.log(`Learning year: ${currentYear}`);
```

#### التشغيل: `node dist\main.js`

```bat
node dist\main.js
```

**النتيجة المتوقعة:**

```text
Hello from TypeScript
Learning year: 2026
```

**ما حدث في الكامل:**

```text
src/main.ts          →  (npx tsc)  →  dist/main.js  →  (node)  →  Output
Source Code            Compile Time              Runtime
```

#### تنظيم الأوامر بـ npm Scripts

افتح `package.json`، واستبدل `scripts` بالتالي (احتفظ بـ `devDependencies` الذي أضافه npm):

```json
{
    "scripts": {
        "build": "tsc",
        "typecheck": "tsc --noEmit",
        "start": "node dist/main.js"
    },
    "private": true,
    "type": "module"
}
```

| Script | الوظيفة | يقابل |
|---|---|---|
| `build` | بناء المشروع | `npx tsc` |
| `typecheck` | فحص الأنواع دون إنتاج ملفات | `npx tsc --noEmit` |
| `start` | تشغيل الناتج | `node dist/main.js` |

**التشغيل:**

```bat
npm run build
npm run typecheck
npm start
```

:::tip[لماذا لا نحتاج `npx` داخل Scripts؟]

عند تنفيذ أي Script، يضيف npm مسار `node_modules/.bin` إلى `PATH`. لذلك يستطيع العثور على `tsc` مباشرةً — دون `npx`.


:::

#### اختبار Type Checking عمليًا

افتح `src\main.ts`، وغيّر:

```typescript
const currentYear: number = 2026;
```

إلى:

```typescript
const currentYear: number = "Twenty Twenty-Six";
```

احفظ ونفّذ:

```bat
npm run typecheck
```

**النتيجة المتوقعة:** Type Error لأن String يُسند إلى `number`. هذا هو دور Type Checker.

**بعد الاختبار، أعد القيمة الصحيحة:**

```typescript
const currentYear: number = 2026;
```

ثم:

```bat
npm run build
```

:::warning[`noEmitOnError` لا يحذف مخرجات سابقة]

عند وجود خطأ، يمنع `noEmitOnError: true` توليد ملفات **جديدة**. لكنه لا يحذف ملف `dist/main.js` من Build سابق. لذلك وجود ملف في `dist` لا يعني أن آخر Build نجح.


:::

#### أوامر npm التي ستستخدمها لاحقًا

| الأمر | الوظيفة |
|---|---|
| `npm install` | تثبيت Dependencies من `package.json` |
| `npm install <pkg>` | تثبيت حزمة وإضافتها إلى `dependencies` |
| `npm install -D <pkg>` | تثبيت حزمة تطوير إلى `devDependencies` |
| `npm uninstall <pkg>` | إزالة حزمة |
| `npm list --depth=0` | عرض الحزم المباشرة المثبتة |
| `npm run` | عرض كل Scripts المتاحة |
| `npm ci` | تثبيت نظيف مطابق لـ `package-lock.json` |

**الفرق الجوهري بين `npm install` و`npm ci`:**

| الجانب | `npm install` | `npm ci` |
|---|---|---|
| التعديل على `package-lock.json` | قد يُحدّثه | لا يُعدّله |
| يتطلب `package-lock.json` | لا | نعم |
| يحذف `node_modules` أولًا | لا | نعم |
| الاستخدام | التطوير اليومي | CI/CD والتثبيت النظيف |

:::tip[الاستخدام العملي]

استخدم `npm install` أثناء التطوير لإضافة الحزم. استخدم `npm ci` في بيئات CI/CD حيث تريد تثبيتًا مطابقًا تمامًا لِما تم اختباره.


:::

#### ما لا تحتاجه الآن

- **GitHub:** لا تحتاج إلى رفعه فورًا. عندما تبدأ، أضف `.gitignore` يحتوي:

    ```text
    node_modules/
    dist/
    ```

    ارفع `src/`, `package.json`, `package-lock.json`, `tsconfig.json`. لا ترفع `node_modules` (يُعاد توليده) ولا `dist` (ناتج بناء).

- **Render أو أي منصة نشر:** لا حاجة الآن — لم تبنِ Backend Server بعد.

#### البنية النهائية للمشروع

```text
typescript-learning/
│
├── node_modules/       ← الحزم المثبتة (لا تُرفع)
├── src/
│   └── main.ts         ← الكود المصدري
├── dist/
│   └── main.js         ← ناتج البناء (لا يُرفع)
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

#### التحقق من نجاح الإعداد

| الخطوة | الأمر | النتيجة المتوقعة |
|---|---|---|
| بيئة Node.js | `node -v` | رقم إصدار |
| بيئة npm | `npm -v` | رقم إصدار |
| TypeScript | `npx tsc --version` | رقم إصدار |
| Build | `npm run build` | ملف `dist/main.js` موجود |
| فحص الأنواع | `npm run typecheck` | لا أخطاء |
| التشغيل | `npm start` | طباعة السطرين |

:::note[المرجع الزمني]

رقم `v24.13.1` مثال من بيئة مشروعك؛ استخدم أحدث patch مدعوم ضمن سلسلة LTS متوافقة مع أدواتك. تحقق من [Node.js Release Schedule](https://github.com/nodejs/Release) لأحدث LTS عند الإعداد.


:::

---

## References

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Node.js TypeScript](https://nodejs.org/api/typescript.html)
