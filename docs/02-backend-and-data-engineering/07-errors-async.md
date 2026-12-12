---
title: "Errors & Asynchronous Programming"
sidebar_label: "Errors & Asynchronous Programming"
sidebar_position: 8
description: "Errors & Asynchronous Programming"
---

**SPRINT 02 / REFERENCE 07**

المصدر الأساسي: `07-Errors-and-Asynchronous-Programming.md` من node.zip؛ جرى تنظيم الفصل وتكييفه مع Docusaurus. الأمثلة تعليمية مستقلة، والأمثلة التي تتعمد خطأ النوع ليست برامج إنتاجية.

:::note[Engineering corrections]
`Promise.all` لا يلغي العمليات المتبقية عند رفض إحداها. `await` يعلق الدالة غير المتزامنة وليس Thread كله. `finally` يعمل في التدفق المعتاد حتى مع `return` أو `throw`، لكن ليس ضمانًا عند إنهاء العملية بالقوة. النموذج Microtasks / Tasks في المتصفح ليس مطابقًا حرفيًا لمراحل Node؛ راجع فصل Node.js. لا تعتمد على ترتيب Timers إلا حيث يضمنه السياق.
:::

## 01. القسم الأول: إدارة الأخطاء والاستثناءات (Error Handling & Exception Management)

### 1.1 دورة حياة الأخطاء، رمي الاستثناءات ومكدس الاستدعاءات (Error Lifecycles, `throw`, Stack Traces)

#### 1. النمذجة الذهنية (Mental Model)
تخيل نظام الإنذار في مصنع ذكي: عند وقوع خلل في إحدى الآلات (مثل انقطاع التيار أو استهلاك ذاكرة غير مصرح به)، يتم إيقاف خط الإنتاج فوراً وإرسال كبسولة تحتوي على تقرير دقيق بالحادثة وطرق تتبع الآلات التي سببت هذا الخلل. إذا لم يستجب أي مهندس على هذا المستوى، تتصاعد الإشارة إلى مستويات الإدارة الأعلى، وإذا أُهملت الإشارة كلياً، يتوقف المصنع بالكامل لحماية المنظومة (Uncaught Exception).

![Engineering diagram — 07-errors-async 01](./assets/07-errors-async-01.png)

#### 2. التعريف التقني (Technical Definition)
* **كائن الخطأ (Error Object):** كائن مدمج في محرك JavaScript يمثل حدثاً غير عادي يعطل التدفق الطبيعي للبرنامج. يحتوي الكائن على خاصيتين أساسيتين: `name` (اسم نوع الخطأ) و `message` (وصف نصي للخطأ)، بالإضافة إلى خاصية `stack` (تتبع المكدس).
* **تتبع المكدس (Stack Trace):** سلسلة نصية يولّدها محرك Execution Engine تسجل الترتيب العكسي لجميع إطارات الدوال (Stack Frames) التي كانت قيد التنفيذ لحظة وقوع أو إطلاق الاستثناء.
* **عبارة الرمي (`throw` Statement):** الأمر البرمجي المسؤول عن إيقاف تنفيذ التوافق الجاري وإطلاق كائن استثناء (Exception) ليتم التعامل معه عبر تسلسل الاستدعاءات.

#### 3. لماذا تكمن أهمية هذه المفاهيم؟ (Why It Exists)
تسمح إدارة الأخطاء للبرامج بالتعافي من الظروف غير المتوقعة (مثل فشل الاتصال بالشبكة أو إدخال بيانات غير صحيحة) دون انهيار التطبيق بالكامل. يمنح تتبع المكدس (Stack Trace) المهندسين القدرة على تحديد المكان الدقيق الذي تسبب في المشكلة عبر المسار البرمجي المترابط.

#### 4. كيف تعمل المنظومة؟ (How It Works)
1. عند تقييم عبارة خافقة أو تنفيذ أمر `throw new Error(...)`، يوقف محرك V8 تنفيذ السطر الحالي فوراً.
2. يقفز المحرك للبحث عن كتلة `try...catch` مغلّفة في النطاق المحيط الحالي (Lexical Scope).
3. إذا لم يجد المحرك كتلة معالجة، يقدم على عملية تفكيك المكدس (**Call Stack Unwinding**): يتم إخراج إطار الدالة الحالية من Call Stack والقفز إلى الدالة المستدعية (Caller Frame).
4. تتكرر العملية صعوداً حتى العثور على كتلة `catch` تنقذ البرنامج. إذا وصل الاستثناء إلى النطاق العالمي (Global Scope) دون معالجة، يُعتبر `Uncaught Exception` ويؤدي لإيقاف بيئة التشغيل (Node.js Crash أو استثناء في Console المتصفح).

```typescript
function parseJSONConfig(rawInput: string): unknown {
  // رمي استثناء صريح عند الإدخال الفارغ
  if (!rawInput.trim()) {
    throw new Error("Cannot parse empty configuration string.");
  }
  return JSON.parse(rawInput);
}

function loadApplicationSettings(): void {
  try {
    const config = parseJSONConfig("");
    console.log("Config loaded:", config);
  } catch (error) {
    // التقاط كائن الخطأ وفحص stack trace
    if (error instanceof Error) {
      console.error(`[ERROR HANDLED] ${error.name}: ${error.message}`);
      console.error(`Stack Trace:
${error.stack}`);
    }
  }
}

loadApplicationSettings();
```

> **توضيح هندسي:**
> لغة JavaScript تسمح برمي أي قيمة باستخدام `throw` (مثل `throw "Error!"` أو `throw 404`). ولكن أحدث الممارسات الهندسية الصارمة تُوجب رمي كائنات مشتقة من فئة `Error` الأصلية فقط، لأن القيم الأولية المرماة لا تحتوي على خاصية `stack trace` مما يجعل تتبع الخطأ شبه مستحيل في البيئات الإنتاجية.

---

### 1.2 التسلسل الهرمي لأنواع الأخطاء المدمجة والأخطاء المخصصة (Built-in Error Types Hierarchy & Custom Errors)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الأخطاء كتصنيفات للجرائم في القانون: هناك "مخالفة سرعة" و"سرقة" و"تعدي". كل مخالفة لها اسم وتصنيف محدد، لكن جميعها تشترك تحت طائلة "القانون". وبنفس الطريقة، توفر JavaScript فئة أم وهي `Error` يتفرع منها أخطاء متخصصة في البناء أو الوصول أو الأنواع، كما يمكنك كتابة "قانون جديد" خاص بنظامك عبر إنشاء فئة خطأ مخصصة.

#### 2. الجدول المقارن لأنواع الأخطاء المدمجة (Built-in Error Types Hierarchy)

| نوع الخطأ (Error Type) | سبب الحدوث (Cause & Trigger Condition) | مثال برمجي (Code Snippet) |
| :--- | :--- | :--- |
| **`SyntaxError`** | محاولة تفسير كود يخالف القواعد النحوية للغة ECMAScript أثناء مرحلة Parsing. | `JSON.parse("{ invalid json }")` |
| **`ReferenceError`** | محاولة الوصول إلى متغير غير معرف في جدول النطاق (Scope Table). | `console.log(nonExistentVar);` |
| **`TypeError`** | تنفيذ عملية على قيمة من نوع غير متوافق (مثل استدعاء قيمة ليست دالة). | `const num = 10; (num as any)();` |
| **`RangeError`** | إعطاء قيمة عد دالة تقع خارج النطاق المقبول أو تجاوز سعة مكدس الاستدعاءات. | `new Array(-5);` أو التكرار المباشر الدائم. |
| **`URIError`** | التمرير الفاسد لمعاملات الدوال العالمية لتشفير وفك تشفير عناوين URI. | `decodeURIComponent("%")` |
| **`EvalError`** | خطأ متعلق بالدالة العالمية `eval()` (تاريخي ونادر الاستخدام في Modern JS). | `throw new EvalError();` |

#### 3. إنشاء فئات الأخطاء المخصصة (Custom Error Classes in TypeScript)

في الهندسة البرمجية المعاصرة، يُفضل إنشاء فئات أخطاء مخصصة تمتد من الفئة الأصلية `Error` لإضافة حقول تشخيصية إضافية مثل رموز الاستجابة (HTTP Status Codes) أو تفاصيل البيانات المدخلة.

```typescript
// فئة خطأ مخصصة لإداريات واجهات البرمجة HTTP
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.name = this.constructor.name; // تعيين اسم الفئة المخصصة
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // إصلاح تسلسل البروتوتايب واستعادة تتبع المكدس في V8
    Object.setPrototypeOf(this, new.target.prototype);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`Resource '${resource}' was not found on the server.`, 404);
  }
}

// استخدام الخطأ المخصص
try {
  throw new NotFoundError("UserProfile");
} catch (error) {
  if (error instanceof AppError) {
    console.log(`Status Code: ${error.statusCode}, Message: ${error.message}`);
  }
}
```

---

### 1.3 حماية تدفق التنفيذ واستراتيجيات المعالجة (`try...catch...finally`, TypeScript `unknown` vs `any`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل عملية جراحية: كتلة `try` هي العملية ذاتها، وكتلة `catch` هي فريق الطوارئ الذي يتدخل عند حدوث تعقيدات، أما كتلة `finally` فهي خطوة التعقيم والتنظيف التي يجب تنفيذها حتماً سواء نجحت العملية أو فشلت، لإغلاق الغرفة وإعادة إعداد المستلزمات.

#### 2. هيكلية `try...catch...finally` وتدفق التحكم
تضمن كتلة `finally` التنفيذ المؤكد دائماً، حتى لو احتوت كتلة `try` أو `catch` على جملة `return` صريحة.

![Engineering diagram — 07-errors-async 02](./assets/07-errors-async-02.png)

```typescript
function executeDatabaseQuery(): string {
  console.log("1. Opening Database Connection...");
  try {
    console.log("2. Executing SQL Query...");
    throw new Error("Database Connection Timeout!");
    return "Query Result";
  } catch (error) {
    console.log("3. Handling Error inside catch block...");
    return "Fallback Data";
  } finally {
    // ينفذ دائماً قبل خروج الدالة وإعادة القيمة!
    console.log("4. Closing Database Connection in finally block.");
  }
}

const result = executeDatabaseQuery();
console.log("Final Return Value:", result);
```

#### 3. المعالجة النمطية الصارمة في TypeScript: `unknown` vs `any`
في إصدارات TypeScript الحديثة (منذ TS 4.0 ومع تفعيل الخيار الصارم `useUnknownInCatchVariables`)، أصبح نوع المتغير الممسوك في كتلة `catch(error)` هو `unknown` افتراضياً بدلاً من `any`.

* **لماذا؟** لأن JavaScript تسمح برمي أي قيمة، وبالتالي لا يمكن للمجمع الجزم بأن الكائن الممسوك هو من نوع `Error`.
* **النتيجة:** يجب إجراء عملية **تضييق الأنواع (Type Narrowing)** باستخدام المشغل `instanceof` قبل الوصول إلى خصائص الخطأ.

```typescript
function safeExecute(fn: () => void): void {
  try {
    fn();
  } catch (error: unknown) {
    // error: unknown لا يسمح بالوصول المباشر لـ error.message دون فحص
    if (error instanceof Error) {
      console.error("Standard Error message:", error.message);
    } else if (typeof error === "string") {
      console.error("String Exception caught:", error.toUpperCase());
    } else {
      console.error("An unknown error occurred:", error);
    }
  }
}
```

---

## 02. القسم الثاني: هندسة البرمجة غير المتزامنة (Asynchronous Programming Architecture)

### 2.1 التنفيذ المتزامن مقابل التزامن غير المتزامن ومحرك التنفيذ (Synchronous vs. Asynchronous Execution, Event Loop & Queues)

#### 1. النمذجة الذهنية (Mental Model)
تخيل مطعماً يعمل فيه طباخ واحد (Single-Threaded Event Loop): 
* **التنفيذ المتزامن (Synchronous):** يقف الطباخ أمام الفرن ينتظر نضج البيتزا لمدة 15 دقيقة دون إعداد أي وجبة أخرى، مما يعطل كل الزبائن (Blocking Node.js Thread).
* **التزامن غير المتزامن (Asynchronous Non-blocking):** يضع الطباخ البيتزا في الفرن، ويضبط المؤقت (Background I/O Task)، ثم ينتقل فوراً لتلقي طلبات الزبائن الآخرين. وعند رنين المؤقت (Task Ready)، يقفز لإخراج البيتزا وتقديمها.

#### 2. التعريف التقني وتشريح حلقة الأحداث (Event Loop Architecture)
تنفّذ لغة JavaScript شفرتها في خيط تنفيذ رئيسي واحد (**Single-Threaded Execution**). ولإنجاز العمليات الكثيفة أو عمليات المدخلات والمخرجات (I/O Operations) دون تجميد الواجهة، تعتمد بيئة التشغيل على **حلقة الأحداث (Event Loop)** لإدارة طوابير المهام.

![Engineering diagram — 07-errors-async 03](./assets/07-errors-async-03.png)

#### 3. الفروق الجوهرية بين طوابير المهام (Microtasks vs. Macrotasks)

| الخاصية (Attribute) | طابور المهام الدقيقة (Microtask Queue) | طابور المهام الكبيرة (Macrotask / Task Queue) |
| :--- | :--- | :--- |
| **المكونات والمسؤوليات** | `Promise.then / catch / finally` callbacks, `queueMicrotask()`, `process.nextTick` (Node.js). | `setTimeout`, `setInterval`, `setImmediate` (Node.js), I/O events, UI Rendering. |
| **أولوية التنفيذ (Priority)** | أولوية مطلقة مرتفعة جداً (Highest Priority). | أولوية عادية تنفذ بعد تفريغ طابور Microtasks بالكامل. |
| **سلوك التفريغ (Drain Behavior)** | يُفرغ **بالكامل** حتى آخر مهمة قبل السماح بتنفيذ أي Macrotask أو إعادة رسم الشاشة (Rendering). | يُنفذ المحرك **مهمة واحدة فقط (One Task)** ثم يعود ليفحص طابور Microtasks مجدداً. |

#### 4. تحليل مثال حي لتوقع ترتيب التنفيذ (Execution Order Walkthrough)

```typescript
console.log("1. Synchronous Start");

setTimeout(() => {
  console.log("2. Macrotask (setTimeout)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Microtask 1 (Promise)");
}).then(() => {
  console.log("4. Microtask 2 (Promise Chain)");
});

queueMicrotask(() => {
  console.log("5. Microtask 3 (queueMicrotask)");
});

console.log("6. Synchronous End");

/* 
الناتج الفعلي بالترتيب:
1. Synchronous Start
6. Synchronous End
3. Microtask 1 (Promise)
5. Microtask 3 (queueMicrotask)
4. Microtask 2 (Promise Chain)
2. Macrotask (setTimeout)
*/
```

---

### 2.2 نمط استدعاء الدوال المرتجعة ومخاطر جحيم النداءات (Callback Patterns & Callback Hell)

#### 1. النمذجة الذهنية (Mental Model)
تخيل أنك تطلب طرداً بريدياً وتترك رقم هاتفك للخدمة قائلاً: "عندما يصل الطرد، اتصلوا بي على هذا الرقم". الرقم الذي تركته هو **الدالة المرتجعة (Callback Function)**. ولكن إذا كانت الخدمة تتطلب منك الانتصال بشركة أخرى فور وصول الطرد، ثم بشركة ثالثة، وتداخلت المكالمات داخل بعضها البعض، ستتحول ورقة التعليمات إلى متاهة غير قابلة للقراءة (Callback Hell).

#### 2. نمط الخطأ أولاً في Node.js (Error-First Callback Pattern)
قبل إدخال الوعود (Promises)، كان النمط المعياري لتمرير الدوال المرتجعة في Node.js يشترط أن يكون المعامل الأول للدالة المرتجعة مخصصاً لكائن الخطأ (`err`).

```typescript
import fs from "node:fs";

// نمط Error-First Callback
fs.readFile("config.json", "utf-8", (err: Error | null, data?: string) => {
  if (err) {
    console.error("Failed to read file:", err.message);
    return;
  }
  console.log("File content retrieved successfully:", data);
});
```

#### 3. ظاهرة جحيم النداءات (Callback Hell / Pyramid of Doom)
عندما تعتمد عدة عمليات غير متزامنة على نتائج بعضها البعض، تتداخل الدوال المرتجعة أفقياً لتشكل هرم التشوه النحوي، مما يؤدي إلى صعوبة معالجة الأخطاء وتتبع النطاقات.

```typescript
// أسلوب متداخل وسيئ (Callback Hell)
getUserData(userId, (err, user) => {
  if (err) handleGlobalError(err);
  else {
    getUserOrders(user.id, (err, orders) => {
      if (err) handleGlobalError(err);
      else {
        getOrderDetails(orders[0].id, (err, details) => {
          if (err) handleGlobalError(err);
          else {
            console.log("Order Details:", details);
          }
        });
      }
    });
  }
});
```

---

### 2.3 المعمارية المتقدمة لوعود البيانات (Promises Architecture: States, Chaining & Settling)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الوعد (Promise) مثل أيصال استلام الصيانة في مركز أجهزة: عند تسليم جهازك، يعطيك المركز إيصالاً يضمن لك إحدى نتيجتين في المستقبل: إما إرجاع الجهاز مصلحاً بنجاح (Fulfilled)، أو إرجاع الإيصال مرفقاً ببيان يتعذر فيه الإصلاح (Rejected). وطالما أن الجهاز قيد الصيانة، فإن حالة الإيصال معلقة (Pending). بمجرد صدور النتيجة، تصبح حالة الإيصال نهائية لا يمكن تغييرها (Settled / Immutable).

#### 2. حالات الوعد الثلاث (The Three Promise States)
1. **`Pending` (معلق):** الحالة الأولية للوعد، حيث تكون العملية غير المتزامنة قيد التنفيذ ولم تكتمل بعد.
2. **`Fulfilled` (محقق):** اكتملت العملية بنجاح، وتدفق الوعد بقيمة النتيجة (`value`).
3. **`Rejected` (مرفوض):** فشلت العملية، وتحول الوعد لحالة الرفض مرفقاً بسبب الفشل (`reason`).

> 📌 **قاعدة عدم التعديل (Immutability Rule):** بمجرد أن ينتقل الوعد من حالة `Pending` إلى `Fulfilled` أو `Rejected` (تسمى هذه الحالة بـ **`Settled`**)، تصبح حالته وقيمته غير قابلة للتغيير إطلاقاً.

![Engineering diagram — 07-errors-async 04](./assets/07-errors-async-04.png)

#### 3. السلسلة المتصلة للوعود (Promise Chaining)
تتيح دوال `.then()` و `.catch()` و `.finally()` ربط الوعود ببعضها البعض، حيث ترجع كل دالة `.then()` وعداً جديداً تلقائياً يحمل القيمة المرجعة من الدالة السابقة.

```typescript
function fetchUserId(username: string): Promise<number> {
  return new Promise((resolve, reject) => {
    if (username === "admin") resolve(101);
    else reject(new Error("User not found"));
  });
}

function fetchUserRole(userId: number): Promise<string> {
  return Promise.resolve(userId === 101 ? "Administrator" : "Guest");
}

// Promise Chaining Clean Architecture
fetchUserId("admin")
  .then((userId: number) => {
    console.log(`Fetched User ID: ${userId}`);
    return fetchUserRole(userId); // إرجاع وعد جديد يمرر للـ .then التالية
  })
  .then((role: string) => {
    console.log(`Fetched User Role: ${role}`);
  })
  .catch((error: Error) => {
    console.error("Chain Exception caught:", error.message);
  })
  .finally(() => {
    console.log("Promise Chain completed operations.");
  });
```

---

### 2.4 الصياغة النحوية لـ `async / await` وأنماط معالجة الأخطاء (`async/await`, `return` vs `throw`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل السكرتير الذي يكتب أكواداً غير متزامنة ومعقدة بالوعود، ثم يأتي مترجم خاص ليغطي هذا الكود بغلاف زجاجي يبدو من الخارج كأنه كود متزامن بسيط ومقروء سطر بسطر. صيغة `async/await` هي مجرد غطاء نحوي (Syntactic Sugar) يعلو بناء Promises ليجعل الكود غير المتزامن يقرأ بنفس سهولة الكود المتزامن.

#### 2. القواعد المعمارية لـ `async` و `await`
* **الكلمة المفتاحية `async`:** عند وضعها قبل تعريف أي دالة، تقوم بتغليف القيمة المرجعة تلقائياً داخل `Promise.resolve()`.
* **الكلمة المفتاحية `await`:** لا يمكن استخدامها إلا داخل دالة معرفة بـ `async` (أو Top-Level await في Modern Modules). تقوم بتجميد تنفيذ الدالة الحالية مؤقتاً وتفريغ الخيط الرئيسي حتى يستقر الوعد (Settle).

#### 3. الفروق الحساسة: `return` مقابل `throw` داخل الدوال غير المتزامنة

```typescript
// 1. استخدام return داخل دالة async يحول القيمة إلى Promise محقق (Fulfilled)
async function getSuccessData(): Promise<string> {
  return "Data successfully fetched"; // يطابق Promise.resolve("Data successfully fetched")
}

// 2. استخدام throw داخل دالة async يحول القيمة إلى Promise مرفوض (Rejected)
async function getFailingData(): Promise<string> {
  throw new Error("Unauthorized Network Access"); // يطابق Promise.reject(...)
}

// 3. النمط المعماري المتكامل لمعالجة الأخطاء بـ try...catch
async function executeAsyncWorkflow(): Promise<void> {
  try {
    const data = await getSuccessData();
    console.log("Success Result:", data);
    
    await getFailingData(); // سينتقل التنفيذ فوراً إلى كتلة catch
  } catch (error) {
    if (error instanceof Error) {
      console.error("Caught error in async/await workflow:", error.message);
    }
  }
}

executeAsyncWorkflow();
```

#### 4. خطأ التنفيذ المتتالي غير المقصود (Sequential vs. Concurrent Await Pitfall)

```typescript
function delayTask(ms: number, id: string): Promise<string> {
  return new Promise(resolve => setTimeout(() => resolve(`Task ${id} done`), ms));
}

// ❌ التنفيذ المتتالي البطيء (Sequential - يستغرق 2000ms)
async function runSequential(): Promise<void> {
  const res1 = await delayTask(1000, "A"); // ينتظر 1 ثانية
  const res2 = await delayTask(1000, "B"); // ينتظر 1 ثانية إضافية
  console.log(res1, res2);
}

// ✅ التنفيذ المتوازي السريع (Concurrent - يستغرق 1000ms فقط)
async function runConcurrent(): Promise<void> {
  const promise1 = delayTask(1000, "A"); // بدء المهمة فوراً
  const promise2 = delayTask(1000, "B"); // بدء المهمة الأخرى بالتوازي
  
  const res1 = await promise1;
  const res2 = await promise2;
  console.log(res1, res2);
}
```

---

### 2.5 التنفيذ المتوازي والرقابة على الوعود (Promise Combinators: `Promise.all`, `allSettled`, `race`, `any`)

توفر لغة JavaScript أربعة أدوات مدمجة تُعرف بـ **Promise Combinators** لإدارة مصفوفات متعددة من الوعود بالتوازي وفقاً لاستراتيجيات تشغيلية مختلفة.

#### 1. جدول المقارنة الشامل لمدمجات الوعود (Promise Combinators Taxonomy)

| المشغل (Combinator) | شرط النجاح (Fulfillment Condition) | سلوك الرفض السريع (Short-Circuit Rejection) | القيمة المرجعة عند النجاح (Returned Value) |
| :--- | :--- | :--- | :--- |
| **`Promise.all`** | نجاح **جميع** الوعود في المصفوفة. | **نعم (Short-circuits):** يرفض فوراً عند رفض أول وعد. | مصفوفة تحتوي نتائج كافة الوعود بترتيبها الأصلي. |
| **`Promise.allSettled`** | استقرار **جميع** الوعود (سواء بالنجاح أو الفشل). | **لا:** ينتظر حتى تكتمل كافة الوعود دون اكتفاء أو رفض سريع. | مصفوفة كائنات تصف حالة كل وعد (`status`, `value` / `reason`). |
| **`Promise.race`** | استقرار **أول** وعد (سواء نجح أو فشل أولاً). | **نعم:** يستقر مع أول وعد يحقق أو يرفض القيمة فوراً. | قيمة أو سبب أول وعد مكتمل. |
| **`Promise.any`** | نجاح **أول** وعد محقق (Fulfilled). | **لا:** يتجاهل الرفض حتى يجد أول نجاح، وإذا فشلت جميعها يرمي `AggregateError`. | قيمة أول وعد ينتهي بنجاح. |

#### 2. أمثلة تطبيقية شاملة على الأدوات الأربع (TypeScript Code Examples)

```typescript
const pFast = new Promise<string>(resolve => setTimeout(() => resolve("Fast Success"), 100));
const pSlow = new Promise<string>(resolve => setTimeout(() => resolve("Slow Success"), 500));
const pErr = new Promise<string>((_, reject) => setTimeout(() => reject(new Error("Fatal Fail")), 200));

async function runCombinatorsDemo() {
  // 1. Promise.allSettled: يضمن الحصول على التقرير الكامل
  const allSettledRes = await Promise.allSettled([pFast, pSlow, pErr]);
  console.log("Promise.allSettled Result:", allSettledRes);

  // 2. Promise.race: السباق السريع (ينتهي مع pFast خلال 100ms)
  const raceRes = await Promise.race([pFast, pSlow]);
  console.log("Promise.race Result:", raceRes);

  // 3. Promise.any: يتجاهل الرفض pErr ويجلب أول نجاح pFast
  try {
    const anyRes = await Promise.any([pErr, pFast, pSlow]);
    console.log("Promise.any Result:", anyRes);
  } catch (err) {
    if (err instanceof AggregateError) {
      console.error("All promises failed:", err.errors);
    }
  }

  // 4. Promise.all: سينهر فوراً بسبب pErr بعد 200ms
  try {
    await Promise.all([pFast, pSlow, pErr]);
  } catch (err) {
    if (err instanceof Error) {
      console.error("Promise.all Short-Circuited with error:", err.message);
    }
  }
}

runCombinatorsDemo();
```

---

## 03. القسم الثالث: مراجعة واستيعاب المفاهيم (Review & Mastery)

### 3.1 الأفكار الرئيسية (Key Takeaways)

1. **إدارة الاستثناءات وتفكيك المكدس:** تمنع كتلة `try...catch` انهيار التطبيقات عبر التقاط الاستثناءات أثناء عملية تفكيك إطارات المكدس (Call Stack Unwinding).
2. **صناعة الأخطاء المخصصة:** تُصنع الأخطاء المخصصة باقتطاع الفئة الأصلية `Error` واستعادة الهيكلية عبر `Object.setPrototypeOf(this, new.target.prototype)`.
3. **التأمين بـ `unknown` في TypeScript:** المتغير الممسوك في كتلة `catch` يكون من نوع `unknown` ويتطلب إجراء تضييق نمطي (Type Narrowing) بـ `instanceof Error` قبل قراءة الخصائص.
4. **معمارية حلقة الأحداث (Event Loop):** تُنفذ لغة JavaScript عبر خيط أحادي، وتستعين بـ Microtask Queue (للوعود) و Macrotask Queue (للمؤقتات و I/O)، مع إعطاء الأولوية المطلقة لتفريغ طابور Microtasks بالكامل قبل أي مهمة Macrotask.
5. **الوعود ككائنات ثابتة (Promises Immutability):** يمر الوعد بثلاث حالات (`Pending`, `Fulfilled`, `Rejected`) وتعتبر حالة الـ `Settled` حالة ناتجة وثابتة لا يمكن تعديل قيمتها إطلاقاً.
6. **الصياغة النحوية بـ `async / await`:** تُعتبر صيغة `async/await` غطاءً نحوياً فوق الوعود، ويجب التنبه لعدم السقوط في فخ الانتظار المتتالي السلسلي واستبداله بالاستدعاء التوازي عند استقلال المهمات.
7. **مدمجات الوعود المتخصصة:** يضمن `Promise.all` النجاح الجماعي ويرفض سريعاً عند أول خطأ، بينما يجمع `Promise.allSettled` كافة التقريرات، ويعود `Promise.any` بأول قيمة ناجحة متجاهلاً الأخطاء الإفرادية.

---

### 3.2 القاموس التقني الشامل (Technical Glossary)

| المصطلح التقني (Technical Term) | الشرح والتعريف باللغة العربية |
| :--- | :--- |
| **Call Stack Unwinding** | عملية تفكيك إطارات مكدس الاستدعاءات صعوداً عند حدوث استثناء غير معالج حتى الوصول لكتلة `catch` أو انهيار البرنامج. |
| **Custom Error** | فئة خطأ مخصصة يتم إنشاؤها عبر الوراثة من فئة `Error` الأصلية لتخزين بيانات تشخيصية مخصصة. |
| **Event Loop** | حلقة الأحداث المسؤولة عن تنسيق تنفيذ الشفرة المتزامنة وإدارة توزيع المهام بين Call Stack وطوابير الانتظار. |
| **Microtask Queue** | طابور المهام الدقيقة المخصص لمعالجة دوال الوعود المرتجعة (`Promise.then/catch/finally`) ويمتلك أعلى أولوية تنفيذ. |
| **Macrotask Queue** | طابور المهام الكبيرة المخصص لأحداث المؤقتات (`setTimeout`) والمدخلات والمخرجات (I/O). |
| **Promise Settled** | حالة الاستقرار النهائي للوعد بعد تحوله لـ `Fulfilled` أو `Rejected` واستحالة تغيير حالته بعد ذلك. |
| **AggregateError** | كائن خطأ خاص يجمّع عدة أخطاء منفصلة معاً، ويُرمى تلقائياً عند فشل جميع الوعود داخل `Promise.any`. |
| **Syntactic Sugar** | غطاء نحوي مبسط يُضاف إلى لغة البرمجة لتسهيل القراءة والكتابة دون تغيير المعمارية البرمجية الأساسية. |

---

### 3.3 أسئلة اختبار الفهم وتحليل ترتيب التنفيذ (Knowledge Check Questions & Execution Scenarios)

#### السجل الأول: تحليل مخرجات حلقة الأحداث (Event Loop Tracing Scenario)
**السؤال:** ما هو الترتيب الدقيق للمخرجات المطبوعة في وحدة التحكم عند تنفيذ الكود التالي؟ اشرح السبب هندسياً.

```typescript
console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve().then(() => {
  console.log("C");
  queueMicrotask(() => console.log("D"));
});

Promise.resolve().then(() => console.log("E"));

console.log("F");
```

<details>
<summary>\<b>🔍 اضغط هنا لعرض الإجابة والتحليل الهندسي المفصل\</b></summary>

**المخرجات بالترتيب الدقيق:**
```text
A
F
C
E
D
B
```

**التحليل الهندسي:**
1. ينفذ المحرك الكود المتزامن أولاً: يطبع `A` ثم يطبع `F`.
2. يتم تسجيل `setTimeout` وإرسال الدالة المرتجعة إلى **Macrotask Queue**.
3. يتم تسجيل دالتي الوعد في **Microtask Queue**: الجدولة تحوي `[C-callback, E-callback]`.
4. ينتهي الكود المتزامن، فيفحص المحرك طابور **Microtask Queue**:
   - ينفذ `C-callback` فيطبع `C` ويضيف `queueMicrotask` جديدة (`D`) لنهاية طابور Microtasks الحالية!
   - ينفذ الدالة التالية في طابور Microtasks وهي `E-callback` فيطبع `E`.
   - يواصل المحرك تفريغ طابور Microtasks فيجد المهمة المضافة `D` ويسحبها فيطبع `D`.
5. بعد تفريغ Microtask Queue بالكامل، ينقل المحرك مهمة واحدة من **Macrotask Queue** وهي دالة `setTimeout` فيطبع `B`.
</details>

---

#### السجل الثاني: فحص معالجة الأخطاء والتنفيذ المتوازي (Parallel Execution Scenario)
**السؤال:** إذا كان لديك ثلاث خدمات شبكية: الأولى تأخذ 200ms وتنجح، الثانية تأخذ 100ms وتفشل برمي استثناء، والثالثة تأخذ 300ms وتنجح.
1. ما الذي يحدث عند تجميعها بـ `Promise.all`؟ وما هو الزمن المستغرق لتلقي النتيجة؟
2. ما الذي يحدث عند استبدالها بـ `Promise.allSettled`؟ وما هي بنية المخرجات؟

<details>
<summary>\<b>🔍 اضغط هنا لعرض الإجابة والتحليل الهندسي المفصل\</b></summary>

**الإجابة:**
1. **عند استخدام `Promise.all`:**
   - يرفض `Promise.all` فوراً (**Short-Circuit Rejection**) بمجرد فشل الخدمة الثانية.
   - **الزمن المستغرق:** 100ms فقط (وقت حدوث أول الرفض)، وتتجاهل النتيجة النهائية للخدمتين الأولى والثالثة.
2. **عند استخدام `Promise.allSettled`:**
   - يرفض `Promise.allSettled` مفهوم الرفض السريع وينتظر مكتفياً حتى تكتمل جميع الخدمات الثلاث.
   - **الزمن المستغرق:** 300ms (زمن أطول خدمة).
   - **بنية المخرجات:** مصفوفة من 3 كائنات: الأول يحتوي `{ status: "fulfilled", value: ... }` والثاني `{ status: "rejected", reason: ... }` والثالث `{ status: "fulfilled", value: ... }`.
</details>

---

### 3.4 المراجع والاستشهادات (References & Source Index)

تم استخراج وتوثيق جميع المفاهيم والأكواد الواردة في هذا الفصل بدقة من المصادر والوثائق التالية:

1. **JS & TS & Node.js Compressed Material (المصدر الرئيسي بالدفتر):**
   - **دورة حياة الأخطاء والتسلسل الهرمي للمستثنيات:** الملاحظات ص 14، 15.
   - **البرمجة غير المتزامنة ودوال Callback:** الملاحظات ص 26، 27.
   - **معمارية الوعود وصيغة async/await ومدمجات الوعود:** الملاحظات ص 28، 29.
   - **حلقة الأحداث وطوابير Microtasks و Macrotasks:** الملاحظات ص 22، 23.
2. **ECMA-262 Language Specification:**
   - التوثيق القياسي لـ `Error` objects و Promise Job Queues.
3. **Node.js Official Documentation:**
   - التوثيق الرسمي لـ Event Loop Execution Phases و Error-first callbacks.
4. **TypeScript Official Manual:**
   - الدليل الرسمي لـ Unknown Catch Variables و Custom Error Subclassing.

## Official references — cross-check

- [developer.mozilla.org — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [nodejs.org — event-loop-timers-and-nexttick](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
