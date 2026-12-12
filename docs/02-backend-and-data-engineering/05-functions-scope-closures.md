---
title: "Functions, Scope & Closures"
sidebar_label: "Functions, Scope & Closures"
sidebar_position: 6
description: "Functions, Scope & Closures"
---

**SPRINT 02 / REFERENCE 05**

المصدر الأساسي: `05-Functions-and-Programming-Concepts.md` من node.zip؛ جرى تنظيم الفصل وتكييفه مع Docusaurus. الأمثلة تعليمية مستقلة، والأمثلة التي تتعمد خطأ النوع ليست برامج إنتاجية.

:::note[Engineering corrections]
`this` في الدالة العادية يعتمد طريقة الاستدعاء، وفي Arrow Function يُلتقط من النطاق المحيط. الـ Closure يحتفظ بالـ bindings التي يحتاجها، وليس بالضرورة بكامل الذاكرة الخارجية. TypeScript لا تغير ذلك. الاستدعاء الذاتي العميق قد يؤدي إلى Stack Overflow؛ لا تعتمد على Tail Call Optimization في Node.js.
:::

## 01. القسم الأول: المعمارية البرمجية للدوال وصيغ التعريف (Function Declarations & Invocation Mechanics)

### 1.1 الإعلان عن الدوال، التعبيرات، والدوال السهمية (Declarations, Expressions & Arrow Functions)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الدالة في برامج الحاسوب مثل **وصفة طهي معيارية**؛ إما أن تضع الوصفة في كتاب الوصفات الرسمي المتاح للجميع في أي وقت (Function Declaration)، أو أن تكتب الوصفة على بطاقة وتضعها داخل متغير محدد في لحظة زمنية معينة (Function Expression)، أو أن تستخدم بطاقة سريعة موجزة مصممة للتنفيذ المباشر دون الاحتفاظ ببيئة طهي مستقلة (Arrow Function).

#### 2. التعريف التقني (Technical Definition)
* **الإعلان عن الدالة (Function Declaration):** صيغة إنشائية مستقلة تبدأ بالكلمة المفتاحية `function` متبوعة باسم الدالة. تخضع لعملية **الرفع الكلي (Full Hoisting)**، حيث يرفع محرك JavaScript جسم الدالة بالكامل واسمها إلى أعلى سياق التنفيذ قبل بدء تنفيذ الكود (ملاحظات ص 6، 7).
* **تعبير الدالة (Function Expression):** إنشاء دالة كجزء من تعبير برمجي وإسنادها إلى متغير (سواء `let` أو `const` أو `var`). لا تخضع للرفع المباشر لجسم الدالة، وتُعامل معاملة قيم المتغيرات (تخضع لـ Temporal Dead Zone إذا أُسندت لـ `let`/`const`).
* **الدوال السهمية (Arrow Functions):** صيغة مختصرة قُدمت في ES6 باستخدام السهم `=>`. تختلف جوهرياً عن الدوال التقليدية في عدم امتلاكها لسياق `this` خاص بها، ولا مساحة `arguments` خاصة، ولا يمكن استخدامها كدوال إنشائية (Constructor Functions) بواسطة الكلمة المفتاحية `new`.

#### 3. جدول المقارنة المعماري بين صيغ تعريف الدوال (Architectural Taxonomy Table)

| الخاصية (Attribute) | الإعلان عن الدالة (Function Declaration) | تعبير الدالة (Function Expression) | الدالة السهمية (Arrow Function) |
| :--- | :--- | :--- | :--- |
| **طريقة التعريف** | `function add(a, b) { ... }` | `const add = function(a, b) { ... }` | `const add = (a, b) => { ... }` |
| **سلوك الرفع (Hoisting)** | رفع كامل للدالة والجسم قبل التنفيذ | رفع المتغير فقط (`undefined` لـ `var` أو TDZ لـ `const/let`) | رفع المتغير فقط وفقاً لنوعه |
| **ربط `this`** | ديناميكي (يعتمد على كيفية الاستدعاء) | ديناميكي (يعتمد على كيفية الاستدعاء) | معجمي (Lexical `this` من البيئة المحيطة) |
| **كائن `arguments`** | متوفر تلقائياً داخل الدالة | متوفر تلقائياً داخل الدالة | غير متوفر (يجب استخدام Rest Parameters `...args`) |
| **الاستخدام كـ Constructor** | نعم (يمكن استدعاؤها بـ `new`) | نعم (إذا لم تكن Arrow Function) | لا (يؤدي استدعاؤها بـ `new` لـ `TypeError`) |
| **خاصية `prototype`** | تملك خاصية `.prototype` | تملك خاصية `.prototype` | لا تملك خاصية `.prototype` |

#### 4. الأمثلة البرمجية بالتفصيل (TypeScript Code Examples)

```typescript
// 1. Function Declaration (تخضع للرفع الكلي)
console.log(calculateArea(5, 10)); // تعمل بنجاح: 50

function calculateArea(width: number, height: number): number {
    return width * height;
}

// 2. Function Expression (تخضع لـ Temporal Dead Zone)
// console.log(multiply(5, 10)); // ReferenceError: Cannot access 'multiply' before initialization

const multiply = function(a: number, b: number): number {
    return a * b;
};

// 3. Arrow Function (سياق معجمي وصيغة موجزة)
const square = (x: number): number => x * x;

// دالة سهمية بإرجاع ضمني لكائن (Implicit Object Return)
const createPoint = (x: number, y: number): { x: number; y: number } => ({ x, y });
```

> **توضيح هندسي:**
> تذكر دائماً أن الاقواس الهلالية وحول جسم الدالة عند الإرجاع الضمني للكائنات `({ x, y })` في الدوال السهمية ضرورية جداً؛ لأن المحرك بدون الأقواس الخارجية سيعتبر الأقواس المعقوفة `{}` بداية لكود الدالة (Block Statement) وليست قيمة كائن أولي مرجع.

---

### 1.2 المعاملات والممررات والمدخلات التلقائية (Parameters, Arguments, Default & Rest Parameters)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **المعاملات (Parameters)** مثل الفتحات المخصصة في شاحنة النقل، بينما **الممررات (Arguments)** هي الصناديق الفعلية التي تضعها داخل تلك الفتحات عند انطلاق الرحلة.

#### 2. التعريف التقني (Technical Definition)
* **المعاملات (Parameters):** أسماء المتغيرات المحددة في إعلان الدالة والتي تُعامل كمتغيرات محلية داخل نطاق الدالة.
* **الممررات (Arguments):** القيم الفعلية التي يتم تمريرها إلى الدالة عند استدعائها.
* **المعاملات التلقائية (Default Parameters):** قيم افتراضية يتم تقييمها واستخدامها في حال كانت الممررات المقابلة غير محددة (`undefined`).
* **معاملات البواقي (Rest Parameters):** تجميع باقي الممررات المستلمة داخل مصفوفة حقيقية باستخدام تركيب `...args`.

#### 3. الشرح الهندسي والتطبيقي (Engineering Mechanics)

```typescript
// استخدام Default Parameters و Rest Parameters في TypeScript
function buildServerConfig(
    host: string = "localhost",
    port: number = 8080,
    ...tags: string[]
): { endpoint: string; tags: string[] } {
    return {
        endpoint: `http://${host}:${port}`,
        tags
    };
}

// حالات الاستدعاء وتقييم المدخلات
console.log(buildServerConfig()); 
// Output: { endpoint: "http://localhost:8080", tags: [] }

console.log(buildServerConfig("api.example.com", 443, "production", "v1", "secure"));
// Output: { endpoint: "http://api.example.com:443", tags: ["production", "v1", "secure"] }

// ملاحظة مهمة: إرسال undefined يُفعّل القيمة التلقائية، بينما إرسال null لا يُفعلها!
console.log(buildServerConfig(undefined, 9000));
// Host يستعيد "localhost" لأن المدخل undefined

console.log(buildServerConfig(null as any, 9000));
// Host يصبح null لأن null قيمة محددة وليست غير محددة!
```

---

### 1.3 مكدس التنفيذ وآليات الإرجاع (Execution Stack, Stack Frames & Return Mechanics)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **مكدس التنفيذ (Call Stack)** مثل رصة من الصحون في المطبخ؛ كلما تم استدعاء دالة جديدة، يُوضع صحن جديد (Stack Frame) في الأعلى، وعندما تنتهي الدالة من عملها أو تُرجع قيمة، يُرفع الصحن من الأعلى ليعود البرنامج إلى الدالة التي أسفلها مباشرة.

#### 2. المخطط التوضيحي لتتبع مكدس الاستدعاءات (Call Stack Execution Flow)

![Engineering diagram — 05-functions-scope-closures 01](./assets/05-functions-scope-closures-01.png)

#### 3. الشرح العميق والتنفيذ الهيكلي
عند استدعاء أي دالة في JavaScript/TypeScript:
1. يتم إنشاء إطار مكدس جديد (**Stack Frame**) يحتوى على المتغيرات المحلية، المعاملات، وعنوان العودة (Return Address).
2. يُضغط الإطار فوق **Call Stack**.
3. عند الوصول لكلمة `return`، تقفز آلية التنفيذ وتُرجع القيمة المحددة، ويتم سحب وتدمير الإطار من المكدس (`Pop`).
4. إذا لم تحتوي الدالة على كلمة `return` صريحة، فإنها تُرجع القيمة `undefined` تلقائياً عند انتهاء آخر سطر برمتها.

---

## 02. القسم الثاني: النطاق المعجمي والإغلاقات البرمجية (Scope Models, Lexical Environments & Closures)

### 2.1 النطاق المعجمي ونطاق الدوال (Lexical Scope vs. Function Scope)

#### 1. التعريف التقني (Technical Definition)
* **النطاق المعجمي (Lexical Scope / Static Scope):** نظام تحديد نطاقات المتغيرات بناءً على **موقع كتابة وتأليف الكود المصدر في الملف**، وليس بناءً على مكانه أو طريقة استدعائه أثناء التشغيل.
* **نطاق الدالة (Function Scope):** المتغيرات المعرفة بـ `var` تكون محصورة داخل الدالة التي أُنشئت فيها، بغض النظر عن الكتل البرمجية الداخلية (`if`, `for`).
* **نطاق الكتلة (Block Scope):** المتغيرات المعرفة بـ `let` و `const` محصورة فقط داخل الكتلة المعقوفة `{}` التي كُتبت داخلها.

```typescript
function outerLexicalExample() {
    const topLevelVar = "I am in Outer Scope";

    function innerLexicalExample() {
        // تستطيع الوصول للمتغير بناءً على موقعها المعجمي داخل outerLexicalExample
        console.log(topLevelVar); 
    }

    innerLexicalExample();
}
```

---

### 2.2 الإغلاقات البرمجية ودورة حياة الذاكرة (Closures & Memory Retention Mechanics)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **الإغلاق البرمجي (Closure)** كأن الدالة المحمولة تأخذ معها "حقيبة ظهر" (Backpack) تحتوي على جميع المتغيرات التي كانت موجودة في البيئة المحيطة بها لحظة ولادتها، وتظل تحتفظ بهذه الحقيبة وتصل لمتغيراتها حتى بعد إغلاق الغرفة (الدالة الأب) وانتهائها من التنفيذ!

#### 2. التعريف التقني (Technical Definition)
**الإغلاق البرمجي (Closure):** هو تركيب يجمع بين دالة والبيئة المعجمية (Lexical Environment) التي أُنشئت فيها هذه الدالة. يسمح الإغلاق للدالة الداخلية بالوصول إلى نطاق الدالة الخارجية (Outer Scope) حتى بعد انتهاء تنفيذ الدالة الخارجية وخروجها من مكدس الاستدعاءات (Call Stack).

![Engineering diagram — 05-functions-scope-closures 02](./assets/05-functions-scope-closures-02.png)

#### 3. التطبيق الهندسي والبرمجي (Engineering Real-World Examples)

##### أ. بناء العدادات المغلقة وخفاء البيانات (Data Privacy & Encapsulation)

```typescript
function createCounter(initialValue: number = 0) {
    // متغير خاص محمي داخل الإغلاق البرمجي
    let count = initialValue;

    return {
        increment(): number {
            count++;
            return count;
        },
        decrement(): number {
            count--;
            return count;
        },
        getValue(): number {
            return count;
        }
    };
}

const counterA = createCounter(10);
console.log(counterA.increment()); // 11
console.log(counterA.increment()); // 12
console.log(counterA.getValue());  // 12
// لا يمكن الوصول للمتغير count مباشرة من الخارج! 
// counterA.count; // undefined / Property error in TS
```

##### ب. خطأ الحلقة التكرارية الشهير (Classic Loop Closure Issue: `var` vs `let`)

```typescript
// 1. السلوك الخاطئ باستخدام var (تشارك نفس النطاق)
for (var i = 0; i < 3; i++) {
    setTimeout(() => {
        console.log(`var loop i: ${i}`); // يطبع: 3, 3, 3!
    }, 100);
}

// 2. الحل الهندسي الحديث باستخدام let (إنشاء نطاق كتلة جديد لكل دورة)
for (let j = 0; j < 3; j++) {
    setTimeout(() => {
        console.log(`let loop j: ${j}`); // يطبع: 0, 1, 2!
    }, 100);
}
```

---

## 03. القسم الثالث: أنماط البرمجة الوظيفية والاستدعاء العكسي (Functional Paradigms & Callbacks)

### 3.1 الدوال ككائنات من الدرجة الأولى والدوال العالية (First-Class Functions & Higher-Order Functions)

#### 1. التعريف التقني (Technical Definition)
* **الدوال ككائنات من الدرجة الأولى (First-Class Functions):** معاملة الدوال كقيم عادية؛ يمكن تخزينها في متغيرات، تمريرها كمدخلات لدوال أخرى، وإرجاعها كقيم من دوال أخرى.
* **الدوال العالية (Higher-Order Functions - HOF):** دالة تستقبل دالة أخرى كـ Parameter، أو ترجع دالة كـ Return Value، أو كلاهما.

```typescript
// HOF تستقبل دالة وترجع دالة جديدة (Function Composition / Wrapper)
function withLogging<T extends (...args: any[]) => any>(fn: T): T {
    return ((...args: Parameters<T>): ReturnType<T> => {
        console.log(`Executing function with args:`, args);
        const result = fn(...args);
        console.log(`Result:`, result);
        return result;
    }) as T;
}

const addNums = (a: number, b: number): number => a + b;
const loggedAdd = withLogging(addNums);

loggedAdd(5, 7);
// Output Log: Executing function with args: [5, 7]
// Output Log: Result: 12
```

---

### 3.2 دالة الاستدعاء العكسي والتركيب الوظيفي (Callbacks & Function Composition)

#### 1. التعريف التقني (Technical Definition)
* **دالة الاستدعاء العكسي (Callback Function):** دالة يتم تمريرها كمرجع إلى دالة أخرى لتُستدعى لاحقاً بعد اكمال عملية برمجية معينة (سواء كانت متزامنة أو غير متزامنة).

```typescript
// متزامن (Synchronous Callback)
const numbers: number[] = [1, 2, 3, 4, 5];
const doubled = numbers.map((n: number): number => n * 2);

// غير متزامن (Asynchronous Callback)
function fetchData(callback: (data: string) => void): void {
    setTimeout(() => {
        callback("Data fetched successfully!");
    }, 500);
}

fetchData((result) => console.log(result));
```

---

### 3.3 الدوال النقية، الآثار الجانبية، والاستدعاء الذاتي (Pure Functions, Side Effects & Recursion)

#### 1. جدول المفاهيم الوظيفية (Functional Concepts Taxonomy)

| المفهوم (Concept) | التعريف التقني (Technical Definition) | مثال تطبيقي (Example) |
| :--- | :--- | :--- |
| **الدالة النقية (Pure Function)** | دالة ترجع دائماً نفس النتيجة عند إعطائها نفس المدخلات، ولا تسبب أي آثار جانبية (Side Effects) خارج نطاقها. | `const add = (a: number, b: number) => a + b;` |
| **الآثار الجانبية (Side Effects)** | تعديل حالة خارج نطاق الدالة المحلي (مثل تعديل متغير عام، الكتابة في DOM، أو الطباعة بـ `console.log`). | `let g = 0; const addGlobal = (x: number) => { g += x; return g; };` |
| **الاستدعاء الذاتي (Recursion)** | دالة تستدعي نفسها داخل جسمها لحل مشكلة مقسمة لحالات أصغر حتى الوصول لحالة التوقف (Base Case). | حساب المضروب `factorial(n)`. |

```typescript
// مثال للاستدعاء الذاتي النقي (Pure Recursive Function)
function factorial(n: number): number {
    // 1. Base Case (شرط التوقف)
    if (n <= 1) return 1;
    // 2. Recursive Case (الاستدعاء الذاتي)
    return n * factorial(n - 1);
}

console.log(factorial(5)); // 120
```

---

## 04. القسم الرابع: ربط السياق وأنواع TypeScript (Function Binding & Static Types in TS)

### 4.1 ربط الكلمة المفتاحية `this` والأساليب `call`, `apply`, `bind`

#### 1. قواعد تحديد قيمة `this` (The 4 Binding Rules for `this`)
1. **الربط الضمني (Implicit Binding):** عند استدعاء الدالة كطريقة داخل كائن (`obj.method()`)، تشير `this` إلى الكائن الذي أجرى الاستدعاء (`obj`).
2. **الربط الصريح (Explicit Binding):** باستخدام `.call()`, `.apply()`, أو `.bind()`.
3. **ربط المجموع بـ `new` (New Binding):** تشير `this` إلى الكائن الجديد المنشأ.
4. **الربط المعجمي (Lexical Binding):** في الدوال السهمية، تأخذ `this` قيمتها من البيئة المعجمية المحيطة بها لحظة إنشائها.

```typescript
interface User {
    name: string;
    greet(this: User, greeting: string): void;
}

const user: User = {
    name: "Abdallah",
    greet(this: User, greeting: string) {
        console.log(`${greeting}, I am ${this.name}`);
    }
};

const anotherUser = { name: "Sarah" };

// 1. call (تمرير الممررات فرادى)
user.greet.call(anotherUser, "Hello"); // Hello, I am Sarah

// 2. apply (تمرير الممررات كمصفوفة)
user.greet.apply(anotherUser, ["Welcome"]); // Welcome, I am Sarah

// 3. bind (إرجاع دالة جديدة مقيدة بالسياق)
const boundGreet = user.greet.bind(anotherUser, "Hi");
boundGreet(); // Hi, I am Sarah
```

---

### 4.2 تمثيل أنواع الدوال في TypeScript والأشكال المتعددة (TS Function Types, Overloads & Generics)

```typescript
// 1. Type Aliases للدوال
type MathOp = (x: number, y: number) => number;
const divide: MathOp = (a, b) => a / b;

// 2. Function Overloads (الأشكال المتعددة للدوال)
function combine(a: string, b: string): string;
function combine(a: number, b: number): number;
function combine(a: any, b: any): any {
    return a + b;
}

console.log(combine("Hello ", "World")); // "Hello World" (Type: string)
console.log(combine(10, 20));             // 30 (Type: number)

// 3. Generic Functions (الدوال المعممة)
function getFirstElement<T>(arr: T[]): T | undefined {
    return arr[0];
}

const numElem = getFirstElement([10, 20, 30]); // Type inferred: number
const strElem = getFirstElement(["a", "b", "c"]); // Type inferred: string
```

---

## 05. القسم الخامس: مراجعة واستيعاب المفاهيم (Review & Mastery)

### 5.1 الأفكار الرئيسية (Key Takeaways)

1. **الرفع المتفاوت:** ترفع إعلانات الدوال (`Function Declarations`) بكامل جسمها قبل التنفيذ، بينما تُرفَع تعبيرات الدوال السهمية والمقيدة بـ `let`/`const` كمتغيرات في منطقة TDZ.
2. **قوة الإغلاقات:** تسمح `Closures` بالاحتفاظ بنطاق الدوال الخارجية الميتة بالذاكرة، وتُستخدم هندسياً لإنشاء المتغيرات الخاصة والـ Factories.
3. **شخصية `this`:** يُحدد سياق `this` في الدوال العادية وقت الاستدعاء (`Runtime Invocation`)، بينما يُحدد معجمياً (`Lexical Scope`) في الدوال السهمية.
4. **الصفاء الوظيفي:** الدوال النقية (`Pure Functions`) تسهل اختبار واكتشاف أخطاء الأنظمة الموزعة لعدم اعتمادها أو تأثيرها على بيئة خارجية.

---

### 5.2 القاموس التقني الشامل (Technical Glossary)

* **Function Declaration (الإعلان عن الدالة):** صيغة إنشائية مستقلة تخضع للرفع الكلي قبل التنفيذ.
* **Closure (الإغلاق البرمجي):** دالة تحتفظ بالوصول إلى بيئتها المعجمية الخارجية حتى بعد انتهاء تنفيذ تلك البيئة.
* **Lexical Scope (النطاق المعجمي):** تحديد نطاق رؤية المتغيرات وفقاً لموقع كتابة الكود في الملف المصدر.
* **Higher-Order Function (الدالة العالية):** دالة تستقبل أو ترجع دالة أخرى.
* **Rest Parameters (معاملات البواقي):** تجميع ممررات الاستدعاء المتبقية في مصفوفة واحدة باستخدام `...`.
* **Pure Function (الدالة النقية):** دالة تعطي نفس المخرجات لنفس المدخلات دون إحداث آثار جانبية.

---

### 5.3 أسئلة اختبار الفهم والتحليل (Knowledge Check Questions & Code Scenarios)

#### س1: ماذا يطبع الكود التالي مع توضيح السبب الهندسي؟

```typescript
const obj = {
    name: "Engineering System",
    printNameRegular: function() {
        setTimeout(function() {
            console.log("Regular:", this.name);
        }, 100);
    },
    printNameArrow: function() {
        setTimeout(() => {
            console.log("Arrow:", this.name);
        }, 100);
    }
};

obj.printNameRegular();
obj.printNameArrow();
```

* **الإجابة والتحليل:**
  - `printNameRegular` تطبع: `Regular: undefined` (في البئة المتصفحية أو Node غير الصارمة)، لأن الدالة التقليدية داخل `setTimeout` تُستدعى بواسطة المحرك في النطاق العالمي (`Global Window/Timeout Context`) فيفقد `this` ارتبطه بـ `obj`.
  - `printNameArrow` تطبع: `Arrow: Engineering System` لأن الدالة السهمية تلتقط `this` معجمياً من الدالة المحيطة بها `printNameArrow` والتي تُشير إلى `obj`.

---

### 5.4 المراجع والاستشهادات (References & Source Index)

1. **JS & TS & Node.js Compressed Material (المصدر الرئيسي بالدفتر):**
   - **آلية عمل الدوال والرفع:** الملاحظات ص 6، 7.
   - **المرجعية المعجمية والـ Closures:** الملاحظات ص 11، 12، 14.
   - **الكلمة المفتاحية `this` والربط الصريح:** الملاحظات ص 15، 16.
   - **TypeScript Function Types & Overloads:** الملاحظات ص 32، 34.
2. **ECMA-262 Specification:**
   - التوثيق القياسي لـ Function Environment Records و Call Mechanics.
3. **TypeScript Official Documentation:**
   - الدليل الرسمي لـ Functions, Generic Functions, & Overloads.

## Official references — cross-check

- [www.typescriptlang.org — functions.html](https://www.typescriptlang.org/docs/handbook/2/functions.html)
