---
title: "Node.js Runtime & Event Loop"
sidebar_label: "Node.js Runtime & Event Loop"
sidebar_position: 9
description: "Node.js Runtime & Event Loop"
---

**SPRINT 02 / REFERENCE 08**

المصدر الأساسي: `08-Node.js-Foundations.md` من node.zip؛ جرى تنظيم الفصل وتكييفه مع Docusaurus. الأمثلة تعليمية مستقلة، والأمثلة التي تتعمد خطأ النوع ليست برامج إنتاجية.

:::note[Engineering corrections]
في Node.js تكون JavaScript callbacks عادة على Event Loop واحد لكل isolate، لكن العملية ليست أحادية الخيط حرفيًا؛ توجد Worker Threads وخيوط V8 وlibuv. عمليات الشبكة تعتمد غالبًا Kernel readiness/completion، لا Thread Pool لكل طلب. بدءًا من libuv 1.45 / Node 20 تُعالج Timers بعد poll بدل قبلها وبعدها. ترتيب `process.nextTick` وPromise microtasks يعتمد السياق، وخصوصًا ESM top-level. لا تستعمل `process.exit()` لإنهاء خدمة قبل إغلاق الموارد؛ استخدم `process.exitCode` عند الإمكان.
:::

## 01. القسم الأول: مقدمة إلى بيئة التشغيل والمعمارية الداخلية (Node.js Architecture & Core Subsystems)

### 1.1 المفاهيم الأساسية وبيئة التشغيل (Node.js as a JavaScript Runtime Environment)

#### 1. النمذجة الذهنية (Mental Model)
تخيل لغة JavaScript كمحرك سيارة سابق للتجميع (V8 Engine) تم تصميمه في الأصل ليعمل فقط داخل هيكل السيارة السياحية المتخصصة (المتصفح Web Browser). بيئة **Node.js** هي العملية الهندسية التي أخذت هذا المحرك ونقلوه إلى شاحنة نقل ثقيلة مخصصة للمصانع والخوادم (Server Architecture)؛ حيث تم تزويد المحرك بسلسلة من المكونات الكهروميكانيكية الثقيلة (مثل مكتبة Libuv وواجهات نظام التشغيل C++ Bindings) لتتمكن الشاحنة من الوصول المباشر إلى مستودعات البيانات (File System)، شبكات النقل (Network Sockets)، والتحكم الكامل بمكونات المصنع (Operating System Kernels).

![Engineering diagram — 08-nodejs-runtime 01](./assets/08-nodejs-runtime-01.png)

#### 2. التعريف التقني (Technical Definition)
* **Node.js:** هو بيئة تشغيل مفتوحة المصدر، متعددة المنصات (Cross-Platform JavaScript Runtime Environment)، تسمح بتنفيذ شفرات JavaScript خارج متصفح الويب على مستوى نظام التشغيل (Server-side & Command-Line).
* **تصحيح المفاهيم الشائعة (Common Misconceptions):**
  1. **Node.js ليس لغة برمجة (Not a Programming Language):** لغة البرمجة هي JavaScript/TypeScript، بينما Node.js هو بيئة تشغيل (Runtime) تحتضن هذه اللغة وتزودها بـ APIs خاصة بالخوادم.
  2. **Node.js ليس إطار عمل (Not a Framework):** الأطر مثل Express.js أو NestJS تُبنى فوق Node.js، بينما Node.js هو البنية التحتية الأساسية التي تُشغّل تلك الأطر.
  3. **Node.js ليس أحادي الخيط بالكامل (Not purely Single-Threaded):** الخيط الرئيسي في Node.js هو الذي ينفذ كود JavaScript فقط عبر حلقة الأحداث (Event Loop)، بينما تستخدم مكتبة Libuv الداخلية حوض خيوط متوازي (Thread Pool) متعدد الخيوط مع دعم الإدخال/الإخراج اللامباشر على مستوى النواة (Kernel Non-blocking I/O).

#### 3. لماذا تكمن أهمية Node.js؟ (Why It Exists)
قبل ظهور Node.js عام 2009 بواسطة *Ryan Dahl*، كانت لغة JavaScript محصورة في المتصفحات لتقديم تفاعليات بسيطة للواجهات الأمامية. بينما كانت الخوادم التقليدية (مثل Apache HTTP Server مع PHP أو Java Servlets) تعتمد نموذج "خيط لكل طلب" (Thread-per-Request)، مما يتسبب في استهلاك هائل للذاكرة وتوقف الخيوط (Thread Blocking) عند الانتظار أثناء عمليات الإدخال والإخراج (I/O Bottlenecks). جاء Node.js ليحل هذه المشكلة بتوفير معماري أحادي الخيط غير ضاغط (Single-threaded Event-driven Architecture) قادر على التعامل مع عشرات آلاف الاتصالات التزامنية (High Concurrency) بإنتاجية استثنائية واستهلاك أدنى للموارد.

---

### 1.2 التصنيف الهندسي: المقارنة المعمارية بين المتصفح وNode.js (Node.js vs. Browser Runtime)

تتشارك البيئتان في استخدام **محرك V8** (في حالة Chrome وNode.js) لتفسير وتجميع شفرة JavaScript، ولكنهما تختلفان تماماً في **البيئة الحاضنة (Host Environment)** وواجهات البرمجة المتاحة (Host APIs).

#### جدول المقارنة المعمارية التفصيلي (Browser Runtime vs. Node.js Runtime)

| البعد المعماري (Architectural Dimension) | بيئة المتصفح (Browser Runtime) | بيئة نود (Node.js Runtime) |
| :--- | :--- | :--- |
| **الكائن العام (Global Object)** | `window` (أو `self`) | `global` (أو `globalThis` في المعايير الحديثة) |
| **المسؤولية الرئيسية (Primary Role)** | تفاعل الواجهة الأمامية (UI Renders & DOM Manipulation) | معالجة الطلبات الخلفية، الوصول للخوادم وإدارة البيانات |
| **واجهات البرمجة المتاحة (Available APIs)** | DOM, `document`, `window`, LocalStorage, Web APIs | `fs`, `path`, `http`, `net`, `crypto`, `buffer`, `stream` |
| **إدارة الملفات والنظام (FileSystem & Security)** | محظورة تماماً لدواعي الأمان (Sandboxed Environment) | وصول كامل وغير مقيد لنظام الملفات والعمليات على الخادم |
| **نظام الوحدات (Module Systems)** | ES Modules (`import`/`export`) عبر المترجمات أو المتصفح | CommonJS (`require`/`module.exports`) و ES Modules |
| **إدارة الأحداث والتزامن (Async Concurrency)** | Web APIs + Browser Event Loop | Libuv + Node.js Event Loop Phase Queue System |

> **توضيح هندسي:**
> حاول تشغيل الكود `console.log(window)` داخل Node.js وستحصل فوراً على خطأ `ReferenceError: window is not defined`. في المقابل، حاول تنفيذ `require('fs')` داخل متصفح Chrome وستحصل على `Uncaught ReferenceError: require is not defined`. هذا يوضح بشكل قاطع أن اللغة واحدة (JavaScript)، لكن البيئة الحاضنة والـ APIs المتاحة تختلف كلياً.

---

### 1.3 المعمارية الثلاثية: محرك V8، مكتبة Libuv، وربط C++ (V8 Engine, Libuv Subsystem & C++ Bindings)

تتكون البنية التحتية لـ Node.js من ثلاثة أركان صلبة تتفاعل معاً لتشغيل التطبيقات:

![Engineering diagram — 08-nodejs-runtime 02](./assets/08-nodejs-runtime-02.png)

#### 1. محرك V8 (V8 JavaScript Engine)
* **اللغة الأصلية:** مكتوب بلغة C++.
* **المسؤولية:** تحويل شفرة JavaScript إلى كود آلة تنفيذي (Machine Code) عبر مفسر Ignition ومجمع TurboFan JIT، وإدارة تخصيص كومة الذاكرة (Memory Heap)، ومكدس الاستدعاءات (Call Stack)، وعملية جمع القمامة (Garbage Collection).

#### 2. مكتبة Libuv (Libuv Asynchronous I/O Library)
* **اللغة الأصلية:** مكتبة مفتوحة المصدر مكتوبة بلغة C بلورها فريق Node.js.
* **المسؤولية:** توفير بنية الإدخال/الإخراج غير الضاغطة (Non-blocking I/O). تتضمن مكتبة Libuv تطبيق **حلقة الأحداث (Event Loop)**، وطلايع طوابير الأحداث (Phased Event Queues)، و**حوض الخيوط المتوازي (Thread Pool)** لتسليم العمليات الثقيلة على مستوى نظام التشغيل.

#### 3. روابط C++ المدمجة (Node.js Core C++ Bindings)
* **المسؤولية:** توفير طبقة الوساطة والربط (Bridge) بين دالة JavaScript التي يستدعيها المطور (مثل `fs.readFile`) وبين الكود المكتوب بلغة C++ داخل مكتبة Libuv أو V8. تُترجم الروابط البيانات والوسائط من كائنات V8 JavaScript Objects إلى بيانات C++ Structs والعكس.

---

## 02. القسم الثاني: حلقة الأحداث، الجدولة، وتنفيذ المهام (Event Loop, Scheduling & Execution Phases)

### 2.1 النموذج أحادي الخيط وغير الضاغط (Single-Threaded Non-Blocking I/O Paradigm)

#### 1. النمذجة الذهنية (Mental Model)
تخيل مطعماً يعمل فيه **نادل واحد فقط (Single Thread)**. إذا جاء زبون وطلب وجبة تحتاج إلى 20 دقيقة طهي في المطبخ، فإن النادل لا يقف أمام المطبخ منتظراً الوجبة بدون حركة (Blocking). بدلاً من ذلك، يدون النادل الطلب ويرسله إلى الطهاة في المطبخ (OS Kernel / Thread Pool)، ثم يعود مباشرة لاستقبال الزبائن الجدد وإخلاء الطاولات (Non-blocking). عندما تجهز الوجبة، يضعها الطاهي على رف الوجبات المكتملة (Event Queue)، وحين يفرغ النادل من عمله الحالي، يأخذ الوجبة ويقدمها للزبون (Event Loop Callback execution).

![Engineering diagram — 08-nodejs-runtime 03](./assets/08-nodejs-runtime-03.png)

---

### 2.2 مراحل حلقة الأحداث التفصيلية (The 6 Phases of Node.js Event Loop)

تتكون حلقة الأحداث في Node.js من **ست مراحل دائرية رئيسية (Phases)**. في كل مرحلة، تمتلك حلقة الأحداث طابوراً خاصاً (FIFO Queue) من استدعاءات الاسترجاع (Callbacks) التي يجب تنفيذها قبل الانتقال للمرحلة التالية:

![Engineering diagram — 08-nodejs-runtime 04](./assets/08-nodejs-runtime-04.png)

#### تفكيك مراحل حلقة الأحداث الست:

1. **مرحلة المؤقتات (Timers Phase):**
   تنفذ استدعاءات الاسترجاع المجدولة بواسطة `setTimeout()` و `setInterval()` بمجرد انقضاء المهلة الزمنية المحددة.
2. **مرحلة الاستدعاءات المعلقة (Pending Callbacks Phase):**
   تنفذ استدعاءات الإدخال/الإخراج التي أُجلت من الدورة السابقة (مثل أخطاء شبكة TCP مثل `ECONNREFUSED`).
3. **مرحلة التحضير والخمول (Idle, Prepare Phase):**
   تُستخدم داخلياً فقط بواسطة محرك Node.js لإعادة تنظيم البنية التشغيلية.
4. **مرحلة الاستطلاع (Poll Phase):**
   المرحلة الأكثر حرجاً؛ حيث تجلب Node.js أحداث الإدخال/الإخراج الجديدة وتنفذ كافة استدعاءات القراءة والكتابة للشبكة والملفات. إذا كان طابور هذه المرحلة فارغاً، فقد تتوقف حلقة الأحداث هنا للانتظار المؤقت لحين وصول أحداث I/O جديدة.
5. **مرحلة التدقيق (Check Phase):**
   تنفذ الاستدعاءات المجدولة صراحة باستخدام الدالة الفورية `setImmediate()`.
6. **مرحلة الإغلاق (Close Callbacks Phase):**
   تنفذ استدعاءات إغلاق المقابس والموارد مثل `socket.on('close', ...)`.

---

### 2.3 طوابير المهام الدقيقة، الجدولة الفورية (`process.nextTick()`, `setImmediate()`, Microtasks vs. Macrotasks)

إلى جانب مراحل حلقة الأحداث الست (التي تُسمى Macrotask Queues)، توجد طوابير عالية الأولوية تُسمى **طوابير المهام الدقيقة (Microtask Queues)**، وتُنفذ فوراً **بين أي مرحلتين من مراحل حلقة الأحداث بل وحتى قبل الانتقال للاستدعاء التالي في نفس المرحلة**.

![Engineering diagram — 08-nodejs-runtime 05](./assets/08-nodejs-runtime-05.png)

#### 1. طابور `process.nextTick()` (Next-Tick Queue)
* يُفرغ Next-Tick Queue عادةً بعد callback الحالي وقبل Promise microtasks؛ لكن ترتيب التنفيذ في ESM top-level مختلف.
* ينفذ الاستدعاء فور انتهاء العملية الحالية المباشرة وقبل أن تواصل حلقة الأحداث طريقها إلى أي مرحلة أو أي طابور آخر.
* ⚠️ **تحذير هندسي:** الاستخدام المفرط أو المتكرر التكعيبي لـ `process.nextTick()` يؤدي إلى تجويع حلقة الأحداث (Event Loop Starvation)، مما يمنع مراحل I/O والمؤقتات من التنفيذ تماماً.

#### 2. طابور الوعود `Promise Microtasks`
* ينفذ استدعاءات الوعود المسواة (`.then()`, `.catch()`, `await`).
* يُفرغ قبل العودة إلى دورة Event Loop؛ ترتيب Next-Tick وPromise يتوقف على السياق.

#### 3. المقارنة الجوهرية: `process.nextTick()` vs `setImmediate()` vs `setTimeout()`

```typescript
// مثال تطبيقي لتتبع دقيق لترتيب التنفيذ في Node.js
console.log('1. Synchronous Main Line');

setTimeout(() => {
  console.log('2. setTimeout (Timer Phase)');
}, 0);

setImmediate(() => {
  console.log('3. setImmediate (Check Phase)');
});

Promise.resolve().then(() => {
  console.log('4. Promise.then (Microtask Queue)');
});

process.nextTick(() => {
  console.log('5. process.nextTick (High-Priority Microtask)');
});

console.log('6. Synchronous End');

// ترتيب توضيحي في CommonJS؛ في ESM top-level تتقدم Promise microtasks على nextTick.
// 1. Synchronous Main Line
// 6. Synchronous End
// 5. process.nextTick (High-Priority Microtask)
// 4. Promise.then (Microtask Queue)
// 2. setTimeout (Timer Phase)  <-- قد يختلف الترتيب بين 2 و 3 عند التشغيل في النطاق الرئيسي
// 3. setImmediate (Check Phase)
```

> **توضيح هندسي:**
> إذا تم استدعاء `setTimeout(..., 0)` و `setImmediate(...)` من داخل استدعاء إدخال/إخراج (مثلاً داخل `fs.readFile`), فإن `setImmediate` **ستنفذ دائماً قبل `setTimeout`** لأن حلقة الأحداث تكون حينها في مرحلة Poll Phase، والمرحلة التالية لها مباشرة في الدورة هي مرحلة Check Phase التي تخدم `setImmediate`.

---

## 03. القسم الثالث: حوض الخيوط وتفاعل نظام التشغيل (Libuv Thread Pool & OS System Calls)

### 3.1 حوض الخيوط المتوازية (Libuv Thread Pool & `UV_THREADPOOL_SIZE`)

على الرغم من أن شفرة JavaScript تُنفذ على خيط واحد (Main Event Loop Thread)، إلا أن مكتبة Libuv تمتلك **حوض خيوط متوازي (Thread Pool)** في الخلفية بلغة C/C++ لمعالجة المهام التي لا يدعم نظام التشغيل تنفيذها بشكل غير ضاغط على مستوى النواة.

#### الحجم الافتراضي والتحكم (`UV_THREADPOOL_SIZE`):
* الحجم الافتراضي للحوض هو **4 خيوط (4 Threads)**.
* يمكن تعديل حجم الحوض بحد أقصى يصل إلى 128 خيطاً عن طريق ضبط متغير البيئة قبل تشغيل التطبيق:
  `process.env.UV_THREADPOOL_SIZE = '8';` أو عبر السطر البرمجي للبيئة `UV_THREADPOOL_SIZE=8 node app.js`.

#### المهام التي تُحال صراحة إلى Thread Pool:
1. **جميع عمليات نظام الملفات (File System APIs):** مثل `fs.readFile`, `fs.writeFile`, `fs.stat`. (أنظمة التشغيل لا توفر Non-blocking Async File I/O موحداً عبر الكيرنل).
2. **العمليات التشفيرية المجهدة (Cryptographic Operations):** مثل `crypto.pbkdf2`, `crypto.randomBytes`, `crypto.scrypt`.
3. **عمليات الضغط وفك الضغط (Zlib Compression):** مثل `zlib.gzip`, `zlib.deflate`.
4. **دوال البحث عن أسماء النطاقات (DNS Lookup):** وتحديداً `dns.lookup` (لأنها تستخدم استدعاء النظام المتزامن `getaddrinfo`).

---

### 3.2 الفرق المعماري بين الإدخال/الإخراج غير الضاغط وحوض الخيوط (Non-blocking I/O vs. Thread Pool Operations)

يعتقد كثير من المهندسين خطأً أن كل عملية غير متزامنة في Node.js تذهب إلى Thread Pool. **هذا مفهوم خاطئ تماماً.**

![Engineering diagram — 08-nodejs-runtime 06](./assets/08-nodejs-runtime-06.png)

#### المقارنة المعمارية الجوهرية:

| الخاصية (Attribute) | الإدخال/الإخراج عبر النواة (Kernel Non-blocking I/O) | الإدخال/الإخراج عبر حوض الخيوط (Libuv Thread Pool) |
| :--- | :--- | :--- |
| **المجال والتطبيقات** | شبكات TCP/UDP، طلبات HTTP، المقابس Sockets | عمليات الملفات `fs`، التشفير `crypto`، الضغط `zlib` |
| **الآلية على مستوى الكيرنل** | آليات النواة مثل `epoll` (Linux)، `kqueue` (macOS)، `IOCP` (Windows) | خيوط إضافية مكتوبة بلغة C تزودها مكتبة Libuv في الخلفية |
| **استهلاك خيوط Node.js** | **صفر خيوط إضافية (Zero Threads)**؛ الكيرنل هو من يراقب المقبس | يستهلك خيطاً كاملاً من أصل 4 خيوط في الحوض لحين انتهاء العمل |
| **حدود التزامن** | عشرات آلاف الاتصالات التزامنية لعدم وجود قيد الخيوط | محصورة بعدد خيوط الحوض (`UV_THREADPOOL_SIZE`) |

---

## 04. القسم الرابع: بيئة REPL والمتغيرات العامة للعملية (Process Globals & Node.js Execution Context)

### 4.1 بيئة REPL والمتغيرات العامة للعملية (`process.argv`, `process.cwd()`, `process.env`, `process.exit()`)

توفر بيئة Node.js الكائن العام **`process`** لتزويد البرنامج بجميع المعلومات والتفاعلات المتعلقة بالعملية الحالية الجارية على مستوى نظام التشغيل.

#### 1. بيئة REPL (Read-Eval-Print Loop)
بيئة سطر أوامر تفاعلية يتم الدخول إليها بمجرد كتابة الأمر `node` في الطرفية دون تحديد اسم ملف. تتيح للمطور كتابة كود JavaScript وتقييمه وطباعة النتيجة فوراً في حلقة مستمرة.

#### 2. تفكيك مكونات الكائن العام `process`:

```typescript
// تفكيك واستخدام مكونات الكائن process في Node.js
import process from 'node:process';

// 1. process.argv: مصفوفة وسائط سطر الأوامر
// process.argv[0]: مسار تنفيذي نود نفسه
// process.argv[1]: مسار الملف البرمجي المنفذ
// process.argv[2...]: الوسائط الممررة من المستخدم
console.log('Execution Arguments:', process.argv);

// 2. process.cwd(): مسار دليل العمل الحالي (Current Working Directory)
console.log('Current Working Directory:', process.cwd());

// 3. process.env: كائن يحوي جميع متغيرات البيئة (Environment Variables)
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
console.log(`Server running in ${NODE_ENV} mode on port ${PORT}`);

// 4. process.exit(code): إنهاء العملية الحالية فورياً مع كود الحالة
// code 0: إنهاء بنجاح (Success)
// code 1 (أو أعلى): إنهاء مع وجود خطأ (Failure)
if (!process.env.DATABASE_URL) {
  console.error('CRITICAL ERROR: DATABASE_URL is not defined!');
  process.exit(1);
}
```

---

### 4.2 سياق الهندسة الخلفية وإدارة الموارد (Backend Engineering Context & System Signal Handling)

عند بناء خوادم وتطبيقات برمجية احترافية، يلزم التعامل مع إشارات نظام التشغيل (OS System Signals) لإجراء إغلاق آمن وسليم (Graceful Shutdown) وتجنب فقدان البيانات أو قطع الاتصالات النشطة فجأة.

```typescript
// النمط الهندسي المعتمد للإغلاق الآمن للخدمات (Graceful Shutdown)
import http from 'node:http';
import process from 'node:process';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Server Active\n');
});

server.listen(8080, () => {
  console.log('Server initialized on port 8080');
});

// الاعتراض الهندي لإشارات النظام SIGINT (Ctrl+C) و SIGTERM (Termination Signal)
function handleShutdown(signal: string) {
  console.log(`
Received ${signal}. Initiating Graceful Shutdown...`);
  
  // إغلاق استقبال الطلبات الجديدة مع إنهاء الطلبات الحالية بسلام
  server.close(() => {
    console.log('HTTP Server closed successfully.');
    // إغلاق اتصالات قواعد البيانات والملفات هنا...
    process.exit(0);
  });

  // تحديد مهلة زمنية قصوى للإغلاق القسري إذا علقت الطلبات
  setTimeout(() => {
    console.error('Forced shutdown due to timeout!');
    process.exit(1);
  }, 10000);
}

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));
```

---

## 05. القسم الخامس: مراجعة واستيعاب المفاهيم (Review & Mastery)

### 5.1 الأفكار الرئيسية (Key Takeaways)

1. **Node.js ليس لغة أو إطار عمل** بل هو بيئة تشغيل متعددة المنصات تسحب محرك V8 خارج المتصفح وتدمجه مع مكتبة Libuv وروابط C++ Bindings.
2. **المعمارية أحادية الخيط (Single-Threaded Main Loop)** تعني أن كود JavaScript يُنفذ على خيط رئيسي واحد، بينما تتم إدارة عمليات الإدخال والإخراج عبر الكيرنل وحوض خيوط Libuv.
3. **حلقة الأحداث (Event Loop)** تتكون من 6 مراحل رئيسية (Timers, Pending, Idle/Prepare, Poll, Check, Close)، وتدير تنفيذ طوابير استدعاءات الإدخال/الإخراج.
4. **طوابير المهام الدقيقة (Microtasks)** وتحديداً `process.nextTick()` والوعود `Promise.then` تُعالج قبل متابعة دورة Event Loop في السياق المعتاد؛ لا تفترض ترتيبًا مطلقًا بين الطابورين.
5. **فرق الإدخال/الإخراج غير الضاغط وحوض الخيوط:** اتصالات الشبكة `net`/`http` تتم بدون خيوط إضافية عبر الكيرنل (`epoll`/`kqueue`)، بينما عمليات الملفات والتشفير تُستبعد إلى حوض الخيوط (`Libuv Thread Pool`).
6. **إدارة العملية `process`:** يوفر الكائن العام `process` التحكم بالوسائط `argv` والدليل `cwd()` ومتغيرات البيئة `env` وإشارات الإغلاق الآمن للنظام `SIGINT`/`SIGTERM`.

---

### 5.2 القاموس التقني الشامل (Technical Glossary)

| المصطلح التقني (Technical Term) | الشرح والتعريف باللغة العربية |
| :--- | :--- |
| **JavaScript Runtime Environment** | بيئة تشغيل JavaScript؛ البنية الشاملة المحتضنة للمحرك والواجهات الخارجية. |
| **V8 Engine** | محرك Google المكتوب بـ C++ لتحويل كود JavaScript إلى كود آلة تنفيذي. |
| **Libuv Library** | مكتبة C المدمجة في Node.js المسؤولة عن حلقة الأحداث وحوض الخيوط والإدخال/الإخراج غير الضاغط. |
| **Event Loop** | حلقة الأحداث؛ الحلقة المستمرة المسؤولة عن جدولة وتنسيق تنفيذ الاستدعاءات بين الطوابير. |
| **Non-blocking I/O** | الإدخال/الإخراج غير الضاغط؛ نمط يسمح بمواصلة التنفيذ دون انتظار انتهاء قراءة الملفات أو الشبكة. |
| **Thread Pool** | حوض الخيوط؛ مجموعة من الخيوط المتوازية خلف الكواليس لمعالجة المهام الشاقة (4 خيوط افتراضياً). |
| **Macrotasks vs. Microtasks** | المهام الكبيرة (مراحل حلقة الأحداث) مقابل المهام الدقيقة عالية الأولوية (`nextTick` و`Promise`). |
| **`process.nextTick()`** | دالة جدولة فورية تضع الاستدعاء في أعلى أولوية قبل بدء الدورة التالية لحلقة الأحداث. |
| **Graceful Shutdown** | الإغلاق الآمن؛ نمط برمجي لإغلاق الخوادم بعد استكمال الطلبات الجارية وتحرير الموارد. |

---

### 5.3 أسئلة اختبار الفهم والتحليل وتتبع الأكواد (Knowledge Check Questions & Scenarios)

#### س1: تتبع مخرجات التنفيذ الدقيقة للكود التالي ووضح السبب الهندسي للترتيب:
```typescript
console.log('A');

setTimeout(() => console.log('B'), 0);

setImmediate(() => console.log('C'));

process.nextTick(() => console.log('D'));

Promise.resolve().then(() => console.log('E'));

console.log('F');
```
*إجابة التتبع:*
1. **`A`** (تزمني مباشر).
2. **`F`** (تزمني مباشر).
3. **`E` ثم `D`** في ESM top-level؛ وفي CJS المعتاد **`D` ثم `E`**.
4. **`B`** و **`C`** (في النطاق الرئيسي الأولي، قد ينفذ B قبل C أو العكس بحسب مهلة المكونات، ولكن إذا كان داخل callback سينفذ C قبل B دائماً).

#### س2: يشكو أحد مهندسي الفريق من أن الخادم يتوقف تماماً عن الاستجابة للطلبات عند قيام المستخدم بتشفير كلمة مرور حاسوبية باستخدام `crypto.pbkdf2Sync`. ما هي التشخيصات والمعالجة الهندسية؟
*الإجابة الهندسية:*
الدالة `pbkdf2Sync` هي دالة متزامنة (Blocking Synchronous Operation)، وبالتالي تمنع الخيط الرئيسي الوحيد لـ Node.js (Main Event Loop Thread) من مواصلة العمل، مما يعطل حلقة الأحداث كلياً. الحل هو استخدام الإصدار غير المتزامن `crypto.pbkdf2` (Callback API) أو تغليفه بواسطة `util.promisify` والذي يقوم بترحيل العملية الشاقة فورياً إلى حوض خيوط `Libuv Thread Pool` دون تعطيل حلقة الأحداث.

---

### 5.4 المراجع والاستشهادات (References & Source Index)

تم استخراج وتوثيق جميع المفاهيم والرموز الواردة في هذا الفصل بدقة من المصادر والوثائق التالية:

1. **JS & TS & Node.js Compressed Material (المصدر الرئيسي بالدفتر):**
   - **معمارية Node.js ومكونات Libuv وV8:** الملاحظات ص 21، 22، 23.
   - **مراحل حلقة الأحداث وحوض الخيوط:** الملاحظات ص 24، 25، 40.
   - **المتغيرات العامة والكائنات `process`:** الملاحظات ص 41، 42.
2. **Node.js Official Documentation (Core Architecture & Event Loop Guides):**
   - الوثائق الرسمية لـ Node.js Event Loop, Timers and `process.nextTick()`.
3. **Libuv Official Documentation:**
   - التوثيق الهيكلي لـ Design Overview & Thread Pool Management.

## Official references — cross-check

- [nodejs.org — event-loop-timers-and-nexttick](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [nodejs.org — dont-block-the-event-loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)
- [nodejs.org — process.html](https://nodejs.org/api/process.html)
