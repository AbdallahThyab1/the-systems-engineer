---
title: "Values, Types & Operators"
sidebar_label: "Values, Types & Operators"
sidebar_position: 4
description: "Values, Types & Operators"
---

**SPRINT 02 / REFERENCE 03**

المصدر الأساسي: `03-Values-Types-and-Operators.md` من node.zip؛ جرى تنظيم الفصل وتكييفه مع Docusaurus. الأمثلة تعليمية مستقلة، والأمثلة التي تتعمد خطأ النوع ليست برامج إنتاجية.

:::note[Engineering corrections]
القيم البدائية Immutable، لكن موضعها الفعلي في الذاكرة قرار للمحرك؛ Object Identity ليست مساواة محتوى. `as` Type Assertion ليست تحويلًا للقيمة ولا فحصًا أثناء التنفيذ. `typeof null` يعيد `object` تاريخيًا. `noEmitOnError` هو ما يمنع إخراج JavaScript عند خطأ الأنواع. عمليات Coercion المقصودة قد يرفضها TypeScript حتى لو كانت لها نتيجة في JavaScript؛ استخدم `Number` و`String` عند قصد التحويل.
:::

## 01. القسم الأول: طبيعة القيم، بنية الذاكرة وتصنيف البيانات (Nature of Values, Memory & Type Classification)

### 1.1 الأنواع الأولية وقاعدة عدم التغيير (Primitive Data Types & Immutability Rules)

#### 1. النمذجة الذهنية (Mental Model)
تخيل القيمة الأولية (Primitive Value) مثل **عملة معدنية مختومة**؛ لا يمكنك تعديل القيمة المنقوشة على سطحها أو تغيير زواياها، بل يمكنك فقط استبدال العملة بأكملها بعملة أخرى في يدك. في المقابل، العمليات الحسابية أو النصية لا تعدل القيمة الأصلية بل تنتج قيمة جديدة تماماً في الذاكرة.

#### 2. التعريف التقني (Technical Definition)
النوع الأولي (**Primitive Type**) هو قيمة أساسية ذرية (Basic Atomic Value) يتعامل معها محرك JavaScript ككيان واحد لا يمتلك حالة داخلية قابلة للتعديل (No Internal Mutable State). القيمة الأولية هي القيمة ذات الدلالة المنخفضة (Lowest-level Semantic Value) التي تُبنى منها الهياكل المركبة. جميع الأنواع الأولية غير قابلة للتغيير (**Immutable**) بشكل مطلق؛ أي تعديل على القيمة ينتج كياناً جديداً في الذاكرة بدلاً من تعديل المحتوى الأصلي (ملاحظات ص 5).

تحدد مواصفة ECMAScript سبعة أنواع أولية أساسية:

1. **السلسلة النصية (String):** تتابع من الرموز والمحارف (Sequence of Characters). بالرغم من إمكانية الوصول إلى المحارف عبر الفهارس مثل المصفوفات (`str[0]`)، إلا أن تعديل المحرف مباشرة يفشل صامتاً ولا يغير القيمة، وأي دالة مثل `.toUpperCase()` تخلق سلسلة نصية جديدة.
2. **العدد (Number):** قيمة عددية تُخزن طبقاً لمعيار الجمعية الدولية لمهندسي الكهرباء والإلكترونيات (IEEE 754) بأرقام عشرية ذات دقة مضاعفة 64-بت (64-bit Floating-Point Double Precision). يشمل أرقاماً صحيحة، عشرية، وقيمًا خاصة مثل `NaN` و`Infinity` و`-0`.
3. **القيم المنطقية (Boolean):** قيمة منطقية تتخذ إحدى حالتين فقط: الصواب (`true`) أو الخطأ (`false`)، وتُستخدم في التحكم بالتدفق الشرطي.
4. **الغير محدد (Undefined):** غياب القيمة على مستوى الربط (Unassigned Binding). تشير إلى أن المعرف موجود في نطاق الذاكرة ولكن لم تُسند إليه قيمة فعلياً، أو أن دالة لم ترجع قيمة، أو عقاراً غير موجود بكائن.
5. **العدم الموجه (Null):** غياب القيمة القصدية (Intentional Absence of Value). يُسند صراحة بواسطة المطور للتعبير عن خلّو المتغير من أي كائن أو قيمة.
6. **الرمز الفريد (Symbol):** معرّف أولي فريد ومستقل (Unique Primitive Identifier) أُضيف في ES6، يُستخدم عادة كـ Keys فريدة للكائنات لمنع التضارب.
7. **العدد الكبير (BigInt):** نوع أولي أُضيف للتعامل مع الأعداد الصحيحة ذات الدقة غير المحدودة (Arbitrary-Precision Integers) التي تتجاوز حد الأعداد الأكبر المتاحة بـ Number (`2^53 - 1`).

![Engineering diagram — 03-values-types-operators 01](./assets/03-values-types-operators-01.png)

#### 3. سلوك عدم التعديل (Immutability Code Evidence)
توضح الشفرة التالية بالـ TypeScript والـ JavaScript الفعلي كيف أن المحاولات المباشرة لتعديل القيمة الأولية تفشل دون كتابة قيمة جديدة:

```typescript
// 1. سلوك السلسلة النصية (String Immutability)
let str: string = "hello";
// محاولة تعديل المحرف الأول برمجياً
(str as any)[0] = "H"; 
console.log(str); // Output: "hello" (لم تتغير القيمة الأصلية)

let upperStr: string = str.toUpperCase();
console.log(upperStr); // Output: "HELLO" (تم إنشاء سلسلة جديدة بالكامل)
console.log(str == upperStr); // Output: false

// 2. سلوك الأعداد والرموز (Number & Symbol Immutability)
let count: number = 10;
let newCount: number = count + 5; // خلق عدد جديد 15 في الذاكرة، ويبقى count = 10

const id1: symbol = Symbol("id");
const id2: symbol = Symbol("id");
console.log(id1 === id2); // Output: false (كل رمز فريد ومستقل)
```

> **توضيح هندسي:**
> يحدث الخلط الشائع بين إعادة إسناد المتغير (**Re-assignment**) وتعديل القيمة نفسها (**Mutation**). عند كتابة `let x = "cat"; x = "dog";` أنت لم تعدّل الكلمة "cat"، بل أعدت توجيه الربط (`x`) ليشير إلى القيمة الجديدة "dog". بينما القيمة "cat" بقيت كما هي دون تغيير حتى التقطها جامع القمامة.

---

### 1.2 الأنواع المرجعية والمركبة (Non-Primitive / Reference Types)

#### 1. النمذجة الذهنية (Mental Model)
تخيل النوع المرجعي مثل **صندوق أمانات في بنك**. المتغير لا يحمل الصندوق بأكمله في جيبك، بل يحمل **مفتاح الصندوق وعنوانه (Memory Address)**. يمكنك تغيير محتويات الصندوق (إضافة أو حذف أغراض)، وإذا أعطيت نسخة من العنوان لصديقك، فإن كلاكما يتعامل مع نفس الصندوق والتعديل الذي يجري عليه يراه الطرفان فوراً.

#### 2. التعريف التقني (Technical Definition)
الأنواع المرجعية (**Non-Primitive / Reference Types**) أو الكائنات (**Objects**) هي هياكل بيانات مركبة وممتدة وديناميكية (Expandable, Dynamic, Composite, Complex Structures) تُخزن في كومة الذاكرة (**Memory Heap**). المتغير المرتبط بكائن لا يحزن القيمة المباشرة، بل يحمل عنواناً مرجعياً (**Reference / Pointer**) يشير إلى موقع الكائن في الذاكرة (ملاحظات ص 5، 13).

تشمل الأنواع المرجعية:
* **الكائنات العادية (Object Literals):** مجموعة من الأزواج (`Key: Value`).
* **المصفوفات (Arrays):** مجموعات مرتبة بنصوص فهارس رقمية.
* **الدوال (Functions):** كائنات قابلة للاستدعاء (Callable Objects) تمتلك آلية داخلية `[[Call]]`.
* **البنيات المتقدمة:** Map, Set, WeakMap, WeakSet, Date, Promise, Error.

تتميز هذه الأنواع بكونها قابلة للتحوير والإنشاء الديناميكي (**Mutable**)؛ حيث يمكن إضافة العقارات، حذفها، أو تعديلها دون تغيير عنوان الذاكرة الخاص بالكائن.

#### 3. المقارنة الهندسية الشاملة (Comparative Taxonomy Table)

| وجه المقارنة (Feature) | الأنواع الأولية (Primitive Types) | الأنواع المرجعية (Reference Types) |
| :--- | :--- | :--- |
| **موقع التخزين (Memory Storage)** | المكدس (**Call Stack**) مباشرة. | الكومة (**Memory Heap**) لبيانات الكائن، والمكدس يحمل المرجع فقط. |
| **القابلية للتعديل (Mutability)** | غير قابلة للتعديل (**Immutable**). | قابلة للتعديل والتغيير (**Mutable**). |
| **آلية النقل والإسناد (Assignment)** | النقل بالقيمة (**By Value**). يتم نسخ القيمة الفعلية. | النقل بالمرجع (**By Reference**). يتم نسخ عنوان الذاكرة فقط. |
| **المقارنة (Comparison Mechanics)** | المقارنة بالقيمة (**Value Comparison**). | المقارنة بالهوية المرجعية (**Reference Identity / Address Comparison**). |
| **الحجم والتعقيد (Size & Complexity)** | حجم ثابت وذرّي (Fixed Size). | حجم ديناميكي ومركب (Dynamic Size). |

---

### 1.3 بنية الذاكرة: المكدس مقابل الكومة والهوية المرجعية (Memory Architecture: Stack vs. Heap Allocation & Identity)

#### 1. آلية تخصيص الذاكرة (Allocation Workflows)
عند تنفيذ كود JavaScript، يقسم المحرك الذاكرة المتاحة في RAM إلى منطقتين رئيسيتين:
1. **المكدس (Call Stack):** بنية معالجة منظمة وسريعة تعمل بآلية (LIFO). تُخزن فيها إطارات الاستدعاء للدوّال، المتغيرات الأولية، والعناوين المرجعية الموجهة للكومة.
2. **الكومة (Memory Heap):** مساحة غير منظمة ومخصصة ديناميكياً لتخزين الهياكل المركبة الكبيرة التي تتغير أحجامها أثناء التشغيل.

![Engineering diagram — 03-values-types-operators 02](./assets/03-values-types-operators-02.png)

#### 2. المقارنة بالقيمة مقابل المقارنة بالمرجع (Value vs. Reference Identity)
عند مقارنة قيمتين بـ `===`:
* للأنواع الأولية: يقارن المحرك **القيم الفعلية** المحفوظة في المكدس.
* للأنواع المرجعية: يقارن المحرك **عنوان الذاكرة (Memory Identity / Reference Address)**. حتى لو كان كائنان يمتلكان نفس العقارات ونفس القيم تماماً، فإن مقارنتهما ترجع `false` إذا كان كل منهما يقع في عنوان ذاكرة مختلف (ملاحظات ص 13، 16).

```typescript
// 1. مقارنة القيم الأولية (Value Comparison)
let a: number = 10;
let b: number = a; // نسخ القيمة 10 إلى b
b = 20;
console.log(a); // Output: 10 (a لم تتأثر)
console.log(a === 10); // Output: true

// 2. مقارنة العناوين المرجعية (Reference Comparison)
interface User {
  name: string;
  age: number;
}

const user1: User = { name: "Ali", age: 22 };
const user2: User = user1; // نسخ المرجع 0x001A إلى user2

user2.age = 25; // تعديل الـ Heap عبر المرجع الثاني
console.log(user1.age); // Output: 25 (تأثر الكائن لأن المرجع واحد)
console.log(user1 === user2); // Output: true (نفس العنوان)

const user3: User = { name: "Ali", age: 25 };
console.log(user1 === user3); // Output: false (عناوين ذاكرة مختلفة!)
console.log([] === []); // Output: false (عنوانان مختلفان بالكومة)
```

---

## 02. القسم الثاني: أنظمة الأنواع: JavaScript Runtime مقابل TypeScript Static Systems

### 2.1 الكتابة الديناميكية مقابل الكتابة الاستاتيكية (Dynamic Typing in JS vs. Static Typing in TS)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **JavaScript** مثل نظام مرور بلا إشارات؛ يمكنك قيادة أي نوع من المركبات في أي مسار، والاصطدام يحدث فقط أثناء السير (Runtime). بينما **TypeScript** مثل نظام مراقبة جوي قبل الإقلاع؛ يراجع خطة الطيران وحجم الطائرة وقدرة المدرج أثناء التخطيط (Compile-Time)، وينبهك بالخطر قبل تحريك الطائرة من المطار.

#### 2. التعريف التقني (Technical Definition)
* **JavaScript لغة ذات كتابة ديناميكية (Dynamically Typed Language):** المتغير نفسه لا يمتلك نوعاً ثابتاً، بل القيمة المحفوظة بداخله هي التي تحمل النوع. يمكن للمتغير أن يحمل عدداً، ثم يُعاد إسناده لسلسلة نصية، ثم لكائن أثناء التشغيل دون اعتراض المحرك أثناء مرحلة التحليل النحوي.
* **TypeScript نظام كتابة استاتيكي صلب (Static Type System):** يقدم طبقة فوقية تجمع بين تحديد أنواع المتغيرات (Type Annotations) والاستنتاج التلقائي (Type Inference)، ليقوم بالتحقق من توافق الأنواع أثناء مرحلة البناء والتحويل (**Compile-Time**) قبل إرسال الشفرة للتنفيذ (ملاحظات ص 5، 30، 35).

```typescript
// سلوك JavaScript الديناميكي في بيئة التشغيل
let data: any = 100;
data = "Hello World"; // مقبول تماماً بـ JS
data = { status: "OK" }; // تغير النوع ديناميكياً

// سلوك TypeScript الاستاتيكي عند التجميع
let count: number = 50;
// count = "Fifty"; // Error: Type 'string' is not assignable to type 'number'.
```

---

### 2.2 التدقيق وقت التجميع واختفاء الأنواع (Compile-Time Checking & Type Erasure)

#### 1. آلية عمل المجمع وحذف الأنواع (Type Erasure Lifecycle)
تقتصر وظيفة نظام أنواع TypeScript على مرحلة التطوير والتجميع فقط (**Compile-Time**). بمجرد إتمام مجمع `tsc` لمرحلة التدقيق النمطي (Type Checking)، يقوم بـ **إزالة كافّة تعريفات الأنواع والواجهات (Type Erasure)** وينتج ملف JavaScript نقي وخالٍ تماماً من أي آثار لتعريفات TypeScript.

![Engineering diagram — 03-values-types-operators 03](./assets/03-values-types-operators-03.png)

#### 2. ما يستطيع TypeScript اكتشافه وما لا يستطيع اكتشافه

| النطاق (Scope) | القدرات والحدود (Capabilities & Limitations) | مثال تطبيقي (Code Example) |
| :--- | :--- | :--- |
| **ما يكتشفه TypeScript**; *(Compile-Time)* | - الأخطاء النحوية وتضارب الأنواع أثناء الإسناد.; - الوصول لعقارات غير موجودة بالكائنات.; - التمرير الخاطئ لوسائط الدوال.; - عدم تغطية الحالات في التفرعات التشغيلية. | `const x: number = "10"; // Compiler Error`; `user.getProfileDetails(); // Error if method missing` |
| **ما لا يكتشفه TypeScript**; *(Runtime Only)* | - البيانات القادمة من شبكة الخارجية (API Responses).; - الأخطاء المنطقية وقيم `null` / `undefined` عند استلام مدخلات خارجية غير متوقعة.; - أخطاء قراءة الملفات أو نفاد الذاكرة. | `const res = await fetch(url);`; `const data = await res.json();`; *(لا يمكن ضمان طراز data بدون Runtime Validation)* |

---

### 2.3 فحص الأنواع التشغيلي وتضييق الأنواع (`typeof`, `unknown` vs `any`, & Type Narrowing)

#### 1. المشغّل `typeof` وحالاته الخاصة
المشغّل `typeof` هو مشغل أحادي (Unary Operator) يرجع سلسلة نصية (**String Literal**) تعبر عن نوع القيمة في بيئة التشغيل (Runtime).

```typescript
console.log(typeof "hello");    // "string"
console.log(typeof 42);         // "number"
console.log(typeof true);       // "boolean"
console.log(typeof undefined);  // "undefined"
console.log(typeof Symbol());   // "symbol"
console.log(typeof 10n);        // "bigint"
console.log(typeof function(){}); // "function"

// الحالات الخاصة والتاريخية (Historical Edge Cases):
console.log(typeof null);       // "object" (Bug تاريخي ثابت بـ JS)
console.log(typeof []);         // "object" (المصفوفات كائنات بالكامل)
console.log(typeof NaN);        // "number" (NaN هو رقم غير صالح رياضياً)
```

#### 2. الفرق المعماري بين `unknown` و `any`
* `any`: يلغي نظام فحص الأنواع بالكامل لتصبح المتغيرات أشبه بـ TypeScript عادية، مما يفقد التطبيق حمايته وتتسلل أخطاء Runtime.
* `unknown`: يُمثل نوعاً آمنًا للقيم غير المعروفة؛ حيث يُجبر المطور على إجراء **تضييق نمطي (Type Narrowing)** قبل استخدام القيمة.

```typescript
// استخدام any - غير آمن
let unsafeData: any = "Hello";
unsafeData.nonExistentMethod(); // يمر وقت التجميع ويفشل وقت التشغيل (TypeError)!

// استخدام unknown - آمن ويفرض التضييق (Type Narrowing)
let safeData: unknown = "Hello World";

// safeData.toUpperCase(); // Error: Object is of type 'unknown'.

if (typeof safeData === "string") {
  // يدرك TypeScript داخل هذا البلوك أن القيمة string
  console.log(safeData.toUpperCase()); // Output: "HELLO WORLD"
}
```

---

## 03. القسم الثالث: تحويل الأنواع، التلقائية والقيم المنطقية (Type Conversion, Coercion & Truthiness)

### 3.1 التحويل الصريح مقابل التحويل التلقائي (Explicit Casting vs. Implicit Coercion)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **التحويل الصريح (Explicit Casting)** مثل مترجم فوري تطلب منه بوضوح ترجمة جملة بطلب صريح `String(123)`. أما **التحويل التلقائي (Implicit Coercion)** فهو مثل المحرك الذي يحاول التخمين والتوفيق بين نوعين مختلفين في المعادلة تلقائياً لتبسيط التنفيذ، وقد تخطئ تخميناته إن لم تكن عالماً بقواعدها.

#### 2. التعريف التقني (Technical Definition)
* **التحويل الصريح (Explicit Casting / Conversion):** إجراء تحويل صريح للنوع بطلب مباشر من المطور باستخدام الدوّال المدمجة مثل `String()`, `Number()`, `Boolean()`, `parseInt()`.
* **التحويل التلقائي (Implicit Type Coercion):** عملية يقوم بها محرك JavaScript تلقائياً في بيئة التشغيل (**Runtime**) لتوحيد أنواع البيانات المتخالفة قبل تنفيذ العمليات الحسابية أو المنطقية (ملاحظات ص 9، 18).

```typescript
// 1. التحويل الصريح (Explicit Casting)
const strNum: string = "123";
const parsedNum: number = Number(strNum); // 123
const intVal: number = parseInt("123px", 10); // 123 (يقرأ الأرقام في البداية ويتوقف عند الحروف)
const explicitBool: boolean = Boolean(1); // true

// 2. التحويل التلقائي (Implicit Coercion)
console.log("10" - 2);  // Output: 8 (تحويل النص إلى رقم مع مشغل -)
console.log("10" * "2"); // Output: 20 (تحويل النصين لرقمين مع مشغل *)
console.log(true + 1);   // Output: 2 (تحويل true إلى 1)
console.log(false + 5);  // Output: 5 (تحويل false إلى 0)
```

---

### 3.2 قواعد التجميع والتحويل في العمليات الحسابية (Coercion Rules & `+` Overloading)

#### 1. سلوك المشغّل الحسابي المفرط (`+` Operator Overloading)
المشغّل `+` يمتلك سلوكاً مزدوجاً في JavaScript:
1. **الجمع العددي (Numeric Addition):** إذا كان كلا الطرفين رقمين.
2. **الدمج النصي (String Concatenation):** إذا كان أحد الطرفين على الأقل سلسلة نصية (**String**). عند وجود نص، يتحول الطرف الآخر فوراً لسلسلة نصية ويدمجها المحرك.

#### 2. امثلة ونتائج تحويل العمليات الحسابية (Arithmetic Coercion Matrix)

```typescript
// سلوك الدمج النصي والجمع المتسلسل (يسار إلى يمين)
console.log("1" + 5);        // "15"    (String + Number -> String)
console.log("Age: " + 20);   // "Age: 20"
console.log(1 + 2 + "3");    // "33"    (1+2 = 3 ثم 3 + "3" -> "33")
console.log("1" + 2 + 3);    // "123"   ("1"+2 = "12" ثم "12"+3 -> "123")

// سلوك الطرح والضرب والقسمة (تُجبر التحويل دائماً إلى Number)
console.log("10" - "4");     // 6       (Number - Number)
console.log("abc" - 2);      // NaN     (فشل تحويل "abc" لرقم)
console.log(null + 5);       // 5       (null يتصرف كـ 0 عدادياً)
console.log(undefined + 1);  // NaN     (undefined يتحول لـ NaN في الحساب)
console.log(true * 4);       // 4       (true يتحول لـ 1)
console.log(false * 10);     // 0       (false يتحول لـ 0)
console.log(10 / 0);         // Infinity
```

---

### 3.3 القيم المنطقية: Truthy و Falsy والتحويل المنطقي (Truthy & Falsy Values & Boolean Conversion)

#### 1. القائمة المطلقة للقيم الزائفة (Falsy Values)
في JavaScript، كل القيم تُقيم كـ **Truthy** (صائبة منطقياً) عند تحويلها لـ Boolean، باستثناء **8 قيم فقط تُعتبر Falsy** بشكل مطلق:

1. `false` (القيم المنطقية الزائفة صراحة).
2. `0` (العدد صفر).
3. `-0` (سالب صفر).
4. `0n` (صفر في أعداد BigInt).
5. `""` (السلسلة النصية الفارغة).
6. `null` (العدم الموجه).
7. `undefined` (الغير محدد).
8. `NaN` (ليس عدداً صالحة).

#### 2. مشغل النفي المزدوج (`!!`) والتحويل الشرطي
يمكن تحويل أي قيمة إلى قيمتها المنطقية الأصلية بطلب صريح عبر `Boolean(val)` أو باستخدام المشغل الأحادي الأحادي المزدوج `!!val`.

```typescript
// فحص القيم الزائفة (Falsy Values)
console.log(Boolean(""));          // false
console.log(Boolean(0));           // false
console.log(Boolean(null));        // false
console.log(Boolean(undefined));   // false
console.log(Boolean(NaN));         // false

// فحص القيم الصائبة (Truthy Values - كل ما عدا الـ 8 أعلاه)
console.log(Boolean("Hello"));     // true
console.log(Boolean(" "));         // true (نص يحوي مسافة ليس فارغاً!)
console.log(Boolean([]));          // true (المصفوفة الفارغة كائن مرجعي صائب!)
console.log(Boolean({}));          // true (الكائن الفارغ صائب!)
console.log(Boolean(-10));         // true (الأعداد السالمة صائبة)

// استخدام !! للتحويل المباشر
const inputText: string = "User Input";
const hasContent: boolean = !!inputText; // true
```

---

## 04. القسم الرابع: تصنيف العمليات وتقييم التعبيرات (Operators & Expression Evaluation Taxonomy)

### 4.1 التعبير مقابل الجملة البرمجية (Expression vs. Statement)

#### 1. التعبير (Expression)
وحدة برمجية يتم **تقييمها لاستخراج قيمة واضحة** (Evaluates to a Value). يرجع المحرك القيمة الناتجة لاستخدامها في إسناد أو استدعاء (مثل `5 + 3` أو `x === 10`).

#### 2. الجملة البرمجية (Statement)
تعليمة تنفذ أمراً أو تنظم تدفق البرنامج (Instruction performing an Action). الجمل البرمجية تحرك سلوك البرنامج ولا ترجع قيمة مباشرة (مثل جمل `if`, `while`, `for`, `switch`).

```typescript
// Expression (تعبير يرجع قيمة 8)
const total = 5 + 3; 

// Statement (جملة شرطية تتحكم بالتدفق)
if (total > 5) {
  console.log("Greater");
}
```

---

### 4.2 العمليات الأحادية (Unary Operators)

العمليات الأحادية تعمل على معامل واحد فقط (**One Operand**):

```typescript
// 1. المشغّل الحسابي الأحادي (+) والـ (-)
let numStr: string = "42";
console.log(+numStr); // 42 (يحول النص إلى رقم)
console.log(-numStr); // -42

// 2. التزايد والتناقص القبلي والبعدي (Prefix vs. Postfix)
let x: number = 5;
let a: number = ++x; // Prefix: يزيد x أولاً إلى 6 ثم يرجعه (a = 6, x = 6)

let y: number = 5;
let b: number = y++; // Postfix: يرجع y أولاً (5) ثم يزيد y إلى 6 (b = 5, y = 6)

// 3. المشغل delete
const userObj = { name: "Ali", role: "Admin" };
delete (userObj as any).role; // يحذف العقار role من الهيكل بالذاكرة
console.log(userObj); // { name: "Ali" }

// 4. المشغل void
console.log(void (x + y)); // undefined (يقيم التعبير ويرجع دائماً undefined)

// 5. المشغل Bitwise NOT (~)
console.log(~5); // -6 (يعكس بتات العدد 32-بت)
```

---

### 4.3 عمليات الإسناد المباشر والمنطقي (Assignment Operators: Simple, Chained & Logical Assignment)

#### 1. الإسناد المتسلسل والارتباط من اليمين لليسار (Right-Associative Chained Assignment)
تُقيم عمليات الإسناد من اليمين إلى اليسار (Right-to-Left Evaluation)، وترجع دائماً القيمة المُسندة.

```typescript
let x: number, y: number, z: number;
x = y = z = 10; // زُودت z بـ 10، ورُجعت 10 لـ y، ورُجعت 10 لـ x
```

#### 2. عمليات الإسناد المركبة والمنطقية (Logical Assignment)

```typescript
let title: string = "";

// 1. Logical OR Assignment (||=) -> يسند إذا كانت القيمة الحالية Falsy
title ||= "Default Title"; 
console.log(title); // "Default Title"

// 2. Logical AND Assignment (&&=) -> يسند إذا كانت القيمة الحالية Truthy
let userRole = "Admin";
userRole &&= "Super Admin";
console.log(userRole); // "Super Admin"

// 3. Nullish Coalescing Assignment (??=) -> يسند فقط إذا كانت القيمة null أو undefined
let configCount: number | null = 0;
configCount ??= 10; // لن يُسند لأن 0 ليست null ولا undefined!
console.log(configCount); // 0
```

---

### 4.4 عمليات المقارنة والمساواة (Comparison & Equality: Strict vs. Loose)

#### 1. المساواة الصارمة (`===`) مقابل المساواة الضعيفة (`==`)
* **المساواة الصارمة (`===` / Strict Equality):** تقارن **القيمة والنوع معاً** دون إجراء أي تحويل تلقائي للأنواع.
* **المساواة الضعيفة (`==` / Loose Equality):** تقارن القيم فقط بعد إجراء **تحويل تلقائي للأنواع (Implicit Coercion)** إذا اختلف النوعان.

```typescript
// المساواة الصارمة (Strict)
console.log(5 === 5);         // true
console.log(10 === "10");     // false (نوعان مختلفان: number vs string)
console.log(true === 1);      // false
console.log(null === undefined); // false

// المساواة الضعيفة (Loose)
console.log(10 == "10");      // true (تحول "10" إلى 10)
console.log(true == 1);       // true (تحول true إلى 1)
console.log(null == undefined); // true (قاعدة خاصة بـ JS: null و undefined متساويان ضعيفاً)

// حالة NaN الاستثنائية
console.log(NaN === NaN);     // false (NaN لا يساوي نفسه أبداً)
console.log(Number.isNaN(NaN)); // true (الطريقة الصحيحة للفحص)
```

---

### 4.5 العمليات المنطقية والتأطير القصير (Logical Operators & Short-Circuit Evaluation)

العمليات المنطقية بـ TypeScript ترجع **أحد المعاملين نفسه وليس قيمة Boolean مجردة بالضرورة**:

1. **`&&` (Logical AND):** يرجع أول معامل Falsy يصادفه، وإذا كانت كل المعاملات Truthy يرجع آخر معامل.
2. **`||` (Logical OR):** يرجع أول معامل Truthy يصادفه، وإذا كانت كل المعاملات Falsy يرجع آخر معامل.

#### آلية التقييم القصير (Short-Circuit Mechanics)
إذا تحددت نتيجة التعبير المنطقي من المعامل الأول، يوقف المحرك تقييم المعامل الثاني تماماً ولا ينفذ الدالة المرفقة به.

```typescript
function logExecution(): boolean {
  console.log("Executed Function!");
  return true;
}

// Short-Circuit مع || (توقف فوراً لأن الطرف الأول true)
true || logExecution(); // لن تُنفذ الدالة إطلاقاً!

// Short-Circuit مع && (توقف فوراً لأن الطرف الأول false)
false && logExecution(); // لن تُنفذ الدالة إطلاقاً!

// ارجاع القيم الفعلية
console.log("Hello" && "World"); // Output: "World"
console.log(0 && "User");        // Output: 0
console.log("Default" || "Fallback"); // Output: "Default"
console.log("" || "Fallback");        // Output: "Fallback"
```

---

### 4.6 عمليات الدمج الآمن والدمج العدمي (`??` Nullish Coalescing & `?.` Optional Chaining)

#### 1. الربط الاختياري (`?.` Optional Chaining)
يتيح الوصول للعقارات والدوال داخل الهياكل المركبة بأمان؛ إذا كانت القيمة السابقة `null` أو `undefined` يتوقف التقييم فوراً ويرجع `undefined` دون إطلاق خطأ تشغيلي (`TypeError`).

#### 2. مشغل الدمج العدمي (`??` Nullish Coalescing)
يفحص العدم فقط؛ يرجع المعامل الأيمن فقط إذا كان المعامل الأيسر **`null` أو `undefined`** بالضبط. يختلف عن `||` الذي يتأثر بكل القيم الزائفة مثل `0` أو `""`.

```typescript
interface ApiResponse {
  user?: {
    profile?: {
      displayName?: string;
      likesCount?: number;
    }
  }
}

const response: ApiResponse = {
  user: {
    profile: {
      likesCount: 0 // عدد اللعجبات صفر
    }
  }
};

// 1. استخدام Optional Chaining
const name = response.user?.profile?.displayName; // undefined دون إطلاق TypeError

// 2. المقارنة بين || و ??
const likesWithOR = response.user?.profile?.likesCount || 10;
console.log(likesWithOR); // 10 (لأن 0 تُعتبر Falsy مع || وهذا خطأ برمجي)

const likesWithNullish = response.user?.profile?.likesCount ?? 10;
console.log(likesWithNullish); // 0 (احتفظ بـ 0 لأنها ليست null ولا undefined!)
```

---

### 4.7 العمليات الثنائية على البتات والشرطية (Bitwise, Ternary & Comma Operators)

#### 1. العمليات على البتات (Bitwise Operators)
يقوم محرك V8 بتحويل الأعداد 64-بت إلى أعداد صحيحة بتمثيل 32-بت (32-bit Signed Integers) لتنفيذ العمليات على مستوى البت:
* `&` (AND), `|` (OR), `^` (XOR), `~` (NOT), `<<` (Shift Left), `>>` (Sign-propagating Shift Right), `>>>` (Zero-fill Shift Right).

#### 2. المشغل الشرطي الثلاثي (Ternary Operator)
صيغة مختصرة للجمل الشرطية: `Condition ? ExprIfTrue : ExprIfFalse`.

#### 3. مشغل الفاصلة (Comma Operator)
يقيم جميع المعاملات من اليسار لليمين ويرجع قيمة **المعامل الأخير فقط**.

```typescript
// 1. Ternary Operator
let age: number = 20;
let access: string = age >= 18 ? "Granted" : "Denied";

// 2. Comma Operator
let commaResult = (1, 2, 3, 4); 
console.log(commaResult); // Output: 4
```

---

### 4.8 أسبقية العمليات وترتيب التقييم (Operator Precedence & Evaluation Order)

تحدد جدول أسبقية العمليات (**Operator Precedence**) ترتيب تنفيذ المشغلات عند وجود تعبير مركّب. عند تساوي الأسبقية، يحدد الاتجاه (**Associativity**) الترتيب (إما من اليسار لليمين أو من اليمين لليسار).

```typescript
// التقييم يتم بناءً على الأسبقية: الضرب أسبق من الجمع
let result = 5 + 3 * 2; // 5 + 6 = 11

// الأقواس تكسر الأسبقية الافتراضية
let parenthesized = (5 + 3) * 2; // 8 * 2 = 16

// التقييم من اليسار لليمين للوسائط
let x = 3;
if (x++ > 3) {
  // x++ تقيم أولاً كـ 3 > 3 (false) ثم تصبح x = 4
  console.log("Inside");
}
console.log(x); // Output: 4
```

---

## 05. القسم الخامس: مراجعة واستيعاب المفاهيم (Review & Mastery)

### 5.1 الأفكار الرئيسية (Key Takeaways)

1. **الأنواع الأولية نصوص ذرية وحصينة (Immutable):** الأنواع السبعة الأولية تُخزن في المكدس، وأي عملية تعديل عليها تخلق قيمة جديدة بالكامل بالذاكرة.
2. **الأنواع المرجعية تعتمد الهوية بالذاكرة:** الكائنات والمصفوفات تُخزن في الكومة، وتعتمد المقارنة بينها بـ `===` على عنوان الذاكرة وليس على تساوي المحتويات.
3. **TypeScript طبقة تدقيق اختيارية تختفي وقت التشغيل:** يضمن TypeScript جودة الكود أثناء التجميع (Compile-time)، ثم تُزال الأنواع بالكامل (Type Erasure) ليعمل كود JavaScript نقي بالمحرك.
4. **التحويل التلقائي للأنواع (Coercion) يتبع قواعد صارمة:** المشغل `+` يفضل الدمج النصي عند وجود أي نص، بينما المشغلات الحسابية الأخرى تنفذ تحويلاً عدادياً صريحاً لـ Number.
5. **فرق حاسم بين Falsy و Nullish:** القيم الزائفة Falsy تشمل 8 قيم، بينما Nullish تشمل `null` و `undefined` فقط، وهو ما يجعل المشغل `??` أكثر أماناً لضبط القيم الافتراضية.

---

### 5.2 القاموس التقني الشامل (Technical Glossary)

| المصطلح التقني (Technical Term) | الشرح والتعريف بالعربية |
| :--- | :--- |
| **Primitive Value** | قيمة أولية ذرية غير قابلة للتعديل تُخزن مباشرة في مكدس الذاكرة. |
| **Reference Type** | نوع مركب كائني يُخزن في كومة الذاكرة ويتعامل المتغير مع عنوانه المرجعي. |
| **Immutability** | خاصية عدم القابلية للتعديل على القيمة الأصلية بالذاكرة بعد إنشائها. |
| **Type Erasure** | عملية حظر وإزالة جميع شفرات تعريفات الأنواع الخاصة بـ TypeScript أثناء التجميع لإنتاج JavaScript. |
| **Type Narrowing** | تقنية تضييق الأنواع في TypeScript للتحقق من نوع متغير مبهم (مثل `unknown`) قبل استخدامه. |
| **Implicit Coercion** | تحويل تلقائي لبيانات المتغيرات ينفذه محرك JavaScript أثناء التشغيل لتوفيق العمليات. |
| **Explicit Casting** | تحويل صريح وواضح لنوع البيانات يطلبه المطور باستخدام دوال التحويل. |
| **Truthy / Falsy** | تقييم القيمة كـ صائبة أو زائفة منطقياً عند وضعها في سياق شرطي. |
| **Nullish Coalescing (`??`)** | مشغل دمج يرجع الطرف الأيمن فقط إذا كان الطرف الأيسر `null` أو `undefined`. |
| **Short-Circuit Evaluation** | آلية إيقاف تقييم التعبيرات المنطقية بمجرد حسم النتيجة من المعامل الأول. |

---

### 5.3 أسئلة اختبار الفهم والتحليل وتوقع النتائج (Knowledge Check & Code Execution Scenarios)

#### السؤال الأول: تحليل بنية الذاكرة وتوقع المخرجات
ما هي المخرجات الدقيقة لتنفيذ الأكواد التالية، مع توضيح السبب الهندسي لكل حالة؟

```typescript
// Scenario A
let str1 = "JavaScript";
str1.replace("Java", "Type");
console.log(str1);

// Scenario B
const a = [1, 2, 3];
const b = a;
b.push(4);
console.log(a);

// Scenario C
console.log([] == false);
console.log([] === false);
```

*الإجابة والتحليل الهندسي:*
* **Scenario A:** المخرج `"JavaScript"`. السبب: السلاسل النصية أنواع أولية غير قابلة للتغيير (**Immutable**)، والدالة `.replace()` ترجع سلسلة جديدة ولا تعدل `str1`.
* **Scenario B:** المخرج `[1, 2, 3, 4]`. السبب: المصفوفات أنواع مرجعية (**Reference Types**)، المسند لـ `b` هو عنوان الذاكرة الموجه لكومة الذاكرة نفسها، والتعديل يظهر عبر كلا المتغيرين.
* **Scenario C:** المخرج الأول `true` والثاني `false`. السبب: في `==` يتحول المعاملان لأرقام؛ المصفوفة الفارغة تتحول لنص فارغ `""` ثم إلى `0` و `false` تتحول إلى `0` فتتساويا. أما في `===` فاختلاف النوع (Object vs Boolean) يؤدي لـ `false` فوراً.

---

#### السؤال الثاني: تصميم واجهة برمجة وتجنب الثغرات النمطية
قارن بين استخدام `any` و `unknown` و `undefined` و `null` عند استقبال حقل اختياري من شبكة خارجية (REST API)، ووضح الكيفية المثلى لضمان استقرار التطبيق.

*الإجابة والتحليل الهندسي:*
* استخدام `any` يلغي التدقيق النمطي ويجعل الشفرة عرضة لـ `TypeError` وقت التشغيل إذا كان الحقل المرفوع غير موجود أو يحمل نوعاً مختلفاً.
* استخدام `unknown` مع معالجة حذرية يُلزم المطور بعمل **Type Narrowing** باستخدام `typeof` أو مشغلات الفحص قبل استخدام البيانات.
* الحقل الاختياري يُفضل تمثيله بـ `displayName?: string` أو `string | null` للتمييز بين عدم إرسال الحقل كلياً (`undefined`) وإرساله بقيمة خالية من قِبل المستخدم صراحة (`null`).

---

### 5.4 المراجع والاستشهادات (References & Source Index)

تم استخراج وتوثيق جميع المفاهيم والرموز الواردة في هذا الفصل بدقة من المصادر والوثائق التالية:

1. **JS & TS & Node.js Compressed Material (المصدر الرئيسي بالدفتر):**
   - **الأنواع الأولية وغير الأولية وعدم التعديل:** الملاحظات ص 4، 5.
   - **التحويل التلقائي والصريح للأنواع (Coercion & Casting):** الملاحظات ص 9، 18.
   - **التعبيرات والعمليات بجميع أنواعها:** الملاحظات ص 8، 9.
   - **تراكيب الذاكرة والربط (Stack, Heap, Binding):** الملاحظات ص 2، 4، 13.
   - **دورة حياة TypeScript وتضييق الأنواع:** الملاحظات ص 30، 35، 37.
2. **ECMA-262 Language Specification:**
   - التوثيق القياسي لـ Primitive Types و Arithmetic Coercion Algorithms.
3. **TypeScript Official Documentation:**
   - الدليل الرسمي لـ Type Narrowing و Structural Type Systems.

## Official references — cross-check

- [developer.mozilla.org — Expressions_and_operators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators)
- [www.typescriptlang.org — narrowing.html](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
