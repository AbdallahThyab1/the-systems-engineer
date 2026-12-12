---
title: "Control Flow & Data Structures"
sidebar_label: "Control Flow & Data Structures"
sidebar_position: 5
description: "Control Flow & Data Structures"
---

**SPRINT 02 / REFERENCE 04**

المصدر الأساسي: `04-Control-Flow-and-Data-Structures.md` من node.zip؛ جرى تنظيم الفصل وتكييفه مع Docusaurus. الأمثلة تعليمية مستقلة، والأمثلة التي تتعمد خطأ النوع ليست برامج إنتاجية.

:::note[Engineering corrections]
`readonly` و`Readonly<T>` قيود Compile-time سطحية ولا تجمّد القيمة أثناء التشغيل. المصفوفات ليست مضمونة كذاكرة متجاورة لكل محرك؛ push غالبًا O(1) amortized لا ضمان من ECMAScript. `sort()` يغير المصفوفة، و`toSorted()` يعيد مصفوفة جديدة. `for...in` يتضمن خصائص enumerable الموروثة، و`for...of` يستخدم Iterator. `structuredClone` لا ينسخ الدوال ولا يحافظ على كل prototype مخصص.
:::

## 01. القسم الأول: آليات تدفق التحكم والمنطق الشرطي (Control Flow & Conditional Logic)

### 1.1 مفهوم تدفق التحكم والعبارات الشرطية (`if...else`, `switch...case`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل تدفق التحكم (Control Flow) مثل شبكة سكك حديدية ومفاتيح تحويل المسارات (Rail Track Switches)؛ يبدأ قطار التنفيذ من أول سطر في البرنامج ويتحرك بشكل متسلسل عمودياً، حتى يصل إلى محطة شرطية تتضمن مفتاح تحويل، بناءً على القيمة المنطقية (Boolean Value) المؤشرة في التعبير، يتجه القطار إلى مسار معين ويقفل باقي المسارات البديلة.

#### 2. التعريف التقني (Technical Definition)
* **تدفق التحكم (Control Flow):** هو الترتيب الذي ينفذ به مفسر JavaScript التعاطي مع العبارات البرمجية (Statements). بشكل افتراضي، يتم تنفيذ كود JavaScript خطوة بخطوة من الأعلى إلى الأسفل (Sequential Execution).
* **عبارة التفرع الشرطي (`if...else`):** تركيب برمجي يقوم بتقييم تعبير شرطي (Boolean Expression) إلى قيمة منطقية (`true` أو `false`). إذا كان التعبير حقيقياً (Truthy)، ينفذ الكتلة البرمجية الأولى، وإلا يتجاوزها إلى كتلة `else if` أو `else`.
* **عبارة التجميع الشرطي (`switch...case`):** تركيب تفرع ينفذ تقييماً مطبقاً لمعادلة المساواة الصارمة (`===`) بين تعبير أساسي ومجموعة من الحالات المتعددة (`cases`).

![Engineering diagram — 04-control-flow-data-structures 01](./assets/04-control-flow-data-structures-01.png)

#### 3. التطبيق العملي بلغة TypeScript (Practical Code Example)

```typescript
// استخدام if...else مع تضييق الأنواع (Type Narrowing)
type UserRole = "Admin" | "Editor" | "Viewer";

function getDashboardAccess(role: UserRole, isSubscribed: boolean): string {
  if (role === "Admin") {
    return "Full System Access Granted"; // تقييم مباشر للآدمن
  } else if (role === "Editor" && isSubscribed) {
    return "Content Creation & Edit Access";
  } else {
    return "Read-Only Viewer Access";
  }
}

// استخدام switch...case مع المساواة الصارمة strict equality (===)
function processHTTPStatus(statusCode: number): string {
  switch (statusCode) {
    case 200:
    case 201:
      return "SUCCESS: Operation Completed";
    case 400:
      return "CLIENT ERROR: Bad Request";
    case 404:
      return "CLIENT ERROR: Resource Not Found";
    case 500:
      return "SERVER ERROR: Internal Server Crash";
    default:
      return "UNKNOWN: Unhandled Status Code";
  }
}
```

> **توضيح هندسي:**
> تعمل عبارة `switch` تقنياً باستخدام خوارزمية المساواة الصارمة `===` دون أي تحويل تلقائي للأنواع (No Implicit Coercion). بناءً عليه، فإن الصياغة `switch ("5")` لن تطابق `case 5:`. علاوة على ذلك، في حال إهمال عبارة `break` أو `return` داخل الكتلة الشرطية، يحدث سلوك يُعرف بـ **Fall-through**، حيث يستمر المحرك في تنفيذ الحالات التالية تلقائياً بغض النظر عن تحقق شروطها.

---

### 1.2 التكرار والحلقات البرمجية (`while`, `do...while`, `for`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الحلقات البرمجية (Loops) كعدادات مضمار السباق؛ حيث يستمر العداء في الدوران حول المضمار لطالما أن شرط الاستمرار قائم ولم يُتم عدد الدورات المطلوبة أو تظهر شارة التوقف.

#### 2. التعريف التقني (Technical Definition)
* **حلقة `while`:** حلقة فحص أولية (Pre-test Loop) تضمن تقييم الشرط قبل تنفيذ الكتلة البرمجية. إذا كان الشرط `false` من البداية، لن تنفذ الكتلة إطلاقاً (0 execution count).
* **حلقة `do...while`:** حلقة فحص متأخرة (Post-test Loop) تنفذ الكتلة البرمجية أولاً ثم تقيم الشرط. تضمن هذه الحلقة تنفيذ الكود لمرة واحدة على الأقل (Minimum 1 execution count).
* **حلقة `for` التقليدية:** حلقة تكرار محددة تدمج التهيئة (Initialization)، شرط الاستمرار (Condition)، وخطوة التحديث (Increment/Decrement) في سطر هيكلي واحد.

#### 3. جدول المقارنة المعمارية للحلقات الأساسية (Loop Comparison Table)

| نوع الحلقة (Loop Type) | زمن تقييم الشرط (Condition Timing) | الحد الأدنى للتنفيذ (Min Execution) | استخدامها الهندسي المثالي (Best Use Case) |
| :--- | :--- | :--- | :--- |
| **`while`** | بداية كل دورة (Pre-test) | 0 دورات | التكرار المعتمد على شرط ديناميكي غير معلوم العدد مسبقاً |
| **`do...while`** | نهاية كل دورة (Post-test) | 1 دورة | التفاعلات القائمة على القوائم مثل طلب مدخلات المستخدم وقراءتها مرة قبل الفحص |
| **`for`** | بداية كل دورة (Pre-test) | 0 دورات | التكرار على نطاقات رقمية محددة أو عناصر المصفوفات عبر الفهارس الرقمية |

#### 4. التطبيق العملي بلغة TypeScript

```typescript
// 1. حلقة for التقليدية
const scores: number[] = [85, 92, 78, 90];
let totalScore = 0;

for (let i = 0; i < scores.length; i++) {
  totalScore += scores[i];
}
console.log(`Average: ${totalScore / scores.length}`);

// 2. حلقة while مع الشرط الديناميكي
let queueLength = 3;
while (queueLength > 0) {
  console.log(`Processing item. Remaining in queue: ${queueLength}`);
  queueLength--;
}

// 3. حلقة do...while التفاعلية
let attempts = 0;
do {
  attempts++;
  console.log(`Connection attempt #${attempts}`);
} while (attempts < 1); // تنفذ مرة واحدة قطعاً
```

---

### 1.3 الحلقات المتقدمة والمقارنة المعمارية (`for...of` vs `for...in`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الكائنات كخزائن تحتوي على أدراج تحمل أسماء (Keys)، بينما المصفوفات هي صناديق متسلسلة تحتوي على محتويات فعليّة (Values). حلقة `for...in` تتجول لتسجيل **أسماء الأدراج والخصائص (Keys/Indexes)**، بينما حلقة `for...of` تفتح الصناديق لتستخرج **المحتويات والقيم الفعلية (Values)**.

#### 2. الفروق المعمارية التفصيلية (Architecture Deep Dive)

* **حلقة `for...in`:**
  - مخصصة للتكرار على الخصائص القابلة للتعداد (Enumerable Properties) داخل الكائنات.
  - تعود بأسماء المفاتيح والفهارس بنوع **سلسلة نصية (`string`)** دائماً.
  - تمر عبر السلسلة التكافؤية (Prototype Chain) لتُظهر الخصائص الموروثة القابلة للتعداد، مما يجعلها غير مخصصة للتكرار على المصفوفات.
* **حلقة `for...of`:**
  - مخصصة للتكرار على الأجسام القابلة للتكرار (Iterable Objects) التي تطبق بروتوكول `[Symbol.iterator]` (مثل `Array`, `String`, `Map`, `Set`, `NodeList`).
  - تعود بالقيم المباشرة (Values) المخزنة داخل الهيكل.
  - تقتصر على الهيكل الذاتي وتتجاهل الخصائص العشوائية والسلسلة التكافؤية.

#### 3. جدول المقارنة الفنية الحرج (`for...of` vs `for...in`)

| وجه المقارنة (Dimension) | حلقة `for...in` | حلقة `for...of` |
| :--- | :--- | :--- |
| **الهدف الأساسي (Primary Target)** | الكائنات غير القابلة للتكرار (`Object Literals`) | الهياكل القابلة للتكرار (`Arrays`, `Strings`, `Sets`, `Maps`) |
| **القيمة المرتجعة (Returned Output)** | أسماء المفاتيح والفهارس (`Keys / Indexes` كـ `string`) | القيم الفعلية العناصر المخزنة (`Values`) |
| **السلسلة التكافؤية (Prototype Chain)** | تتجول عبر الخصائص الموروثة القابلة للتعداد | تتجاهل البروتوتايب وتقتصر على قيم المكرر التابع للهيكل |
| **التعامل مع المصفوفات المخلخلة (Sparse Arrays)** | تتجاهل الفهارس غير التأسيسية (Array Holes) | تمر على الفهارس الفارغة وتستخرج القيمة `undefined` |
| **نوع البيانات المتولد في TS** | `string` للمفاتيح دائماً | نوع العناصر الفعلية `T` المحتواة داخل المصفوفة |

```typescript
const techStack: string[] = ["TypeScript", "Node.js", "Docker"];
// إضافة خاصية عشوائية للمصفوفة (توضيح خطورة for...in)
(techStack as any).customTool = "Git";

// 1. استخدام for...in (يقرأ المفاتيح والخصائص الإضافية كـ strings)
console.log("--- for...in Output ---");
for (const key in techStack) {
  console.log(`Key: ${key} (Type: ${typeof key})`); 
  // المخرجات: "0", "1", "2", "customTool"
}

// 2. استخدام for...of (يقرأ القيم الفعلية فقط المندرجة تحت المكرر)
console.log("--- for...of Output ---");
for (const value of techStack) {
  console.log(`Value: ${value}`); 
  // المخرجات: "TypeScript", "Node.js", "Docker"
}
```

---

### 1.4 أوامر التوجيه والقفز البرمجي (`break`, Labeled `break`, `continue`)

#### 1. التعريف التقني (Technical Definition)
* **أمر `break`:** ينهي التنفيذ المباشر للحلقة أو عبارة `switch` الحالية كلياً، وينقل مؤشر التنفيذ إلى السطر البرمجي التالي التابع لكتلة الحلقة.
* **أمر `continue`:** يتجاوز بقية التعليمات البرمجية في الدورة الحالية للحلقة فقط، ويفز فوراً إلى الدورة التالية (Next Iteration) بدءاً من خطوة التحديث أو الشرط.
* **الأوسام المسماة (Labeled Statements):** آلية إلحاق معرف اسمي (Identifier Label) بحلقة خارجية لتوجيه أمر `break` أو `continue` للخروج من حلقات متداخلة متعددة (Nested Loops) بقفزة واحدة.

#### 2. التطبيق العملي بلغة TypeScript

```typescript
// Labeled Break والخروج من الحلقات المتداخلة
const matrix: number[][] = [
  [1, 2, 3],
  [4, 99, 6], // يحتوي القيمة المستهدفة 99
  [7, 8, 9]
];

let foundTarget = false;

outerLoop: for (let r = 0; r < matrix.length; r++) {
  for (let c = 0; c < matrix[r].length; c++) {
    if (matrix[r][c] === 99) {
      console.log(`Target 99 found at Row ${r}, Col ${c}`);
      foundTarget = true;
      break outerLoop; // ينهي تنفيذ الحلقة الخارجية والداخلية فوراً
    }
  }
}
```

---

## 02. القسم الثاني: هيكل بيانات المصفوفات والعمليات العالية (Array Architecture & Methods)

### 2.1 إنشاء المصفوفات، التنظيم في الذاكرة، والمصفوفات المخلخلة (Memory Layout, Indexing & Sparse Arrays)

#### 1. النمذجة الذهنية (Mental Model)
تخيل المصفوفة كمبنى سكني مرقم الأدوار بدءاً من الدور رقم 0؛ في لغات البرمجة المنخفضة، تكون الشقق متلاصقة في الذاكرة (Contiguous Memory Allocation). أما في JavaScript، فالمصفوفات هي كائنات معدلة (Specialized Objects) مع فهارس رقمية، مما يسمح بوجود شقق خالِية لم يتم بناؤها أساساً بين الأدوار، وهو ما يُعرف بالمصفوفات المخلخلة (Sparse Arrays).

#### 2. التحليل المعماري وتصميم الذاكرة (Architecture Deep Dive)

* **طبيعة الذاكرة (Memory Layout):** المصفوفات في JavaScript ليست متصلة ماديّاً بالضرورة داخل الذاكرة كالمصفوفات في C++. محرك V8 يغير تمثيل المصفوفة داخل الذاكرة بناءً على محتواها:
  - **Fast Elements:** مصفوفات متصلة وممتلئة يتم إنشاؤها وتخزينها كمتجهات متسلسلة لسرعة الوصول.
  - **Dictionary Elements:** مصفوفات مخلخلة تحتوِي فجوات، يحولها المحرك داخلياً إلى جدول تجزئة (Hash Table) لتوفير الذاكرة، مما يقلل من سرعة المعالجة.
* **طبيعة الفهارس (Array Indexing & Length):** الفهرس هو مجرد اسم خاصية نصية يتحول تلقائياً، وخاصية `.length` تعود دائماً بقيمة أعلى فهرس رقمي مضاف إليه 1 (`max_index + 1`).
* **المصفوفات المخلخلة مقابل العناصر غير المعرفة (Sparse Arrays vs. `undefined` Elements):**
  - **Array Hole (Slot فارغ):** هو فهرس لا يمتلك أي عنوان أو خاصية مخصصة أساساً داخل الكائن (`index in array === false`).
  - **Explicit `undefined`:** هو فهرس مخصص وموجود فعلياً في الذاكرة، ولكن قيمته المسندة هي القيمة البدائية `undefined` (`index in array === true`).

```typescript
// 1. إنشاء مصفوفة كثيفة (Dense Array)
const denseArray: (number | undefined)[] = [10, undefined, 30];
console.log(0 in denseArray); // true
console.log(1 in denseArray); // true (يوجد عنصر وقيمته undefined)

// 2. إنشاء مصفوفة مخلخلة (Sparse Array) تحتوي Holes
const sparseArray: number[] = [10, , 30]; // الفهرس 1 عبارة عن Hole
console.log(sparseArray.length); // 3
console.log(1 in sparseArray); // false (لا يوجد عنصر مخصص على الفهرس 1)

// سلوك الدعم عند التكرار
console.log("--- Array Holes in Methods ---");
sparseArray.forEach((val, idx) => console.log(`forEach: ${idx} = ${val}`)); 
// مخرجات forEach: تتجاهل الفجوات Hole كلياً! (تطبع الفهرس 0 و 2 فقط)

for (const val of sparseArray) {
  console.log(`for...of: ${val}`); 
  // مخرجات for...of: تقرأ الفجوة وتحولها إلى undefined! (تطبع 10, undefined, 30)
}
```

---

### 2.2 العمليات المباشرة المعدّلة للمصفوفة (Mutating Methods: `push`, `pop`, `shift`, `unshift`, `splice`)

#### 1. التعريف التقني (Technical Definition)
تسمى هذه المجموعة بـ **In-Place Mutating Methods**؛ لأنها تعدل على مصفوفة الأصل المباشرة المخزنة في الذاكرة (Memory Heap) وتغير طاسيها وحجمها، بدلاً من إرجاع مصفوفة جديدة.

#### 2. التفكيك المعماري للعمليات المعدلة (Mutating Taxonomy Table)

| اسم الدالة (Method) | موضع التأثير (Target Location) | العمل المنفذ (Operation) | القيمة المرجعة (Return Value) | التعقيد الزمني (Time Complexity) |
| :--- | :--- | :--- | :--- | :--- |
| **`push(...items)`** | نهاية المصفوفة (Tail) | إضافة عنصر أو أكثر | الطول الجديد للمصفوفة (`length`) | $O(1)$ constant time |
| **`pop()`** | نهاية المصفوفة (Tail) | حذف العنصر الأخير | العنصر المحذوف نفسه | $O(1)$ constant time |
| **`unshift(...items)`** | بداية المصفوفة (Head) | إقحام عنصر أو أكثر | الطول الجديد للمصفوفة (`length`) | $O(n)$ Linear (إعادة فهرسة العناصر) |
| **`shift()`** | بداية المصفوفة (Head) | حذف العنصر الأول | العنصر المحذوف نفسه | $O(n)$ Linear (إعادة فهرسة العناصر) |
| **`splice(start, count, ...insert)`** | أي موضع (Arbitrary) | حذف/استبدال/إضافة | مصفوفة تحتوي العناصر المحذوفة | $O(n)$ Linear (إعادة التجهيز والتحريك) |

![Engineering diagram — 04-control-flow-data-structures 02](./assets/04-control-flow-data-structures-02.png)

#### 3. التطبيق العملي بلغة TypeScript

```typescript
const numbers: number[] = [20, 30, 40];

// 1. push و pop (عمليات ذيل سريعة O(1))
numbers.push(50); // [20, 30, 40, 50]
const lastItem = numbers.pop(); // 50, المصروفة الآن: [20, 30, 40]

// 2. unshift و shift (عمليات رأس تتطلب إعادة فهرسة O(n))
numbers.unshift(10); // [10, 20, 30, 40]
const firstItem = numbers.shift(); // 10, المصفوفة الآن: [20, 30, 40]

// 3. splice (إجراء حذف وإضافة موجه)
// splice(index, deleteCount, ...itemsToInsert)
const removedItems = numbers.splice(1, 1, 99, 100); 
// حذف عنصر واحد من الفهرس 1 (وهو 30)، وإقحام 99 و 100 مكانها.
console.log(numbers); // [20, 99, 100, 40]
console.log(removedItems); // [30]
```

---

### 2.3 العمليات غير المعدّلة المرجعة لنُسخ جديدة (Immutable Methods: `slice`, `concat`, `join`, `includes`, `indexOf`)

#### 1. التعريف التقني (Technical Definition)
تسمى بـ **Pure Immutable Methods**؛ وهي الدوال التي لا تجري أي تعديل على المصفوفة الأصلية، بل تقوم بإنشاء وتخليق نسخة مصفوفة جديدة في الذاكرة تحتوي النتائج المرجوة.

#### 2. المقارنة المعمارية الجوهرية (`slice` مقابل `splice`)

| وجه المقارنة | دالة `slice(start, end)` | دالة `splice(start, deleteCount, ...items)` |
| :--- | :--- | :--- |
| **السلوك على الذاكرة (Mutation Status)** | **غير معدِّلة (Immutable)** — تترك الأصل كما هو | **معدِّلة (Mutating)** — تعدل المصفوفة الأصلية مباشرة |
| **الوسائط (Parameters)** | `start` (شامل) و `end` (غير شامل) | `start` (موضع البدء) و `deleteCount` (عدد العناصر المزالة) |
| **القيمة المرجعة (Return Value)** | مصفوفة مجتزأة جديدة تشمل العناصر المحددة | مصفوفة تحتوي العناصر المحذوفة فقط |

#### 3. التطبيق العملي بلغة TypeScript

```typescript
const original: string[] = ["Apple", "Banana", "Cherry", "Date"];

// 1. slice: اجتزاء غير معدّل
const fruitsSlice = original.slice(1, 3); 
console.log(fruitsSlice); // ["Banana", "Cherry"]
console.log(original); // ["Apple", "Banana", "Cherry", "Date"] (لم تتغير!)

// 2. concat: دمج مصفوفات مفرز ناتج جديد
const moreFruits = original.concat(["Elderberry", "Fig"]);
console.log(moreFruits.length); // 6

// 3. includes و indexOf
console.log(original.includes("Banana")); // true
console.log(original.indexOf("Cherry")); // 2
console.log(original.indexOf("Mango")); // -1 (غير موجود)

// 4. join: تحويل المصفوفة إلى سلسلة نصية متصلة
const csvFormat = original.join(", ");
console.log(csvFormat); // "Apple, Banana, Cherry, Date"
```

---

### 2.4 دوال التكرار العالية والدوال الوظيفية (`forEach`, `map`, `filter`, `reduce`, `find`, `some`, `every`, `sort`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل دوال المصفوفات العالية (Higher-Order Methods) كأنبوب معالجة آلي في مصنع (Pipeline Assembly)؛ يدخل تيار العناصر من جهة، فيقوم محرك المعالجة بإرسال كل عنصر إلى دالة استدعاء راجعة (Callback Function) لتصفيتها، تحويلها، أو تقليصها إلى منتج نهائي واحد.

#### 2. الفروق الفنية الجوهرية (Deep-Dive Comparisons)

* **مقارنة `map` مقابل `forEach`:**
  - `forEach`: تُنفذ Callback على كل عنصر لأحداث **آثار جانبية (Side Effects)** فقط، ولا ترجع أي قيمة إطلاقاً (`returns undefined`). لا يمكن تسلسلها (Unchainable).
  - `map`: تقوم بتحويل كل عنصر وإرجاع مصفوفة جديدة بنفس الطول تماماً تحوي القيم المحولة (`returns New Array<U>`). تتيح التسلسل المباشر (Chainable).
* **دالة `reduce`:**
  - أقوى دالة تجميعية تنفذ تقليص للمصفوفة إلى قيمة واحدة (Object, Number, Array) عبر كائن تجميعي (`accumulator`).

#### 3. جدول مصنف لدوال التكرار العالية (Higher-Order Array Taxonomy)

| اسم الدالة | الهدف العملي من الاستخدام | القيمة المرجعة (Return Value) | تأثير التعديل على الأصل |
| :--- | :--- | :--- | :--- |
| **`forEach(cb)`** | تنفيذ آثار جانبية لكل عنصر | `undefined` | لا تعدل (إلا إذا تم ذلك يدويًا) |
| **`map(cb)`** | تحويل كل عنصر إلى قيمة جديدة | مصفوفة جديدة بنفس الطول `T[]` | لا تعدل (Immutable) |
| **`filter(cb)`** | ترشيح العناصر واستبقاء ما يطابق الشرط | مصفوفة جديدة مشروطة | لا تعدل (Immutable) |
| **`reduce(cb, init)`** | تجميع وتخليق قيمة واحدة من المصفوفة | القيمة التجميعية `Accumulator` | لا تعدل (Immutable) |
| **`find(cb)`** | المطابقة والبحث عن أول عنصر يحقق الشرط | العنصر نفسه `T` أو `undefined` | لا تعدل |
| **`some(cb)`** | التحقق من وجود عنصر واحد على الأقل ينطبق عليه الشرط | قيمة منطقية `boolean` | لا تعدل |
| **`every(cb)`** | التحقق من مطابقة جميع العناصر للشرط | قيمة منطقية `boolean` | لا تعدل |
| **`sort(cb)`** | إعادة ترتيب عناصر المصفوفة وفق معيار | المصفوفة الأصلية مرتبة | **معدِّلة (Mutates Original!)** |

> ⚠️ **تنبيه برمجي حرج حول `sort()`:** 
> تقوم دالة `sort()` التلقائية بتحويل جميع العناصر إلى سلاسل نصية (Strings) قبل المقارنة بشكل افتراضي! بناءً عليه، فإن `[10, 2, 5].sort()` ستنتج `[10, 2, 5]` لأن النص `"10"` يأتي قبل `"2"` أبجدياً. لتفادي هذا الخطأ، يجب دائماً تزويدها بدالة مقارنة رقمية `(a, b) => a - b`.

#### 4. التطبيق العملي بلغة TypeScript

```typescript
interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

const products: Product[] = [
  { id: 1, name: "Laptop", price: 1200, inStock: true },
  { id: 2, name: "Mouse", price: 25, inStock: true },
  { id: 3, name: "Keyboard", price: 75, inStock: false },
  { id: 4, name: "Monitor", price: 300, inStock: true }
];

// 1. filter & map Pipeline (سلسلة عمليات مصفوفية)
const availableProductNames = products
  .filter(p => p.inStock)
  .map(p => p.name.toUpperCase());
console.log(availableProductNames); // ["LAPTOP", "MOUSE", "MONITOR"]

// 2. reduce (حساب إجمالي أسعار المنتجات المتاحة)
const totalPrice = products.reduce((acc, p) => {
  return p.inStock ? acc + p.price : acc;
}, 0);
console.log(`Total Inventory Value: $${totalPrice}`); // $1525

// 3. sort (ترتيب رقمي تصاعدي آمن بدون تخريب النص)
const sortedProducts = [...products].sort((a, b) => a.price - b.price);
```

---

## 03. القسم الثالث: هيكل بيانات الكائنات والتحكم بالمراجع (Object Architecture & Reference Management)

### 3.1 إنشاء الكائنات، الخصائص المباشرة والمحسوبة، ومحددات الوصول (Object Literals, Properties & Accessors)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الكائن (Object) كحقيبة ملصقات مسماة، حيث كل ملصق هو مفتاح (`Key`) يشير إلى خانة تحتفظ بقيمة (`Value`) أو دالة تنفذ سلوكاً (`Method`).

#### 2. التعريف التقني (Technical Definition)
* **الكائن (Object):** تركيب بيانات غير متسلسل يحتفظ بمجموعات من أزواج المفاتيح والقيم (Key-Value Pairs).
* **المفاتيح المحسوبة (Computed Property Names):** آلية تقييم تعبير برمجي محاط بأقواس مربعة `[expression]` ديناميكياً لتوليد اسم المفتاح أثناء إنشاء الكائن.
* **محددات الوصول (Getters & Setters):** دوال خاصة ترتبط بخاصية معينة، تُنفذ تلقائياً عند قراءة الخاصية (`get`) أو التعديل عليها (`set`).

```typescript
const dynamicKey = "role_id";

interface UserProfile {
  username: string;
  [key: string]: any; // Index Signature للخصائص الديناميكية
}

const user: UserProfile = {
  username: "Abdallah",
  [dynamicKey]: 101, // Computed Property
  
  // Getter & Setter
  _age: 25,
  get age(): number {
    return this._age;
  },
  set age(value: number) {
    if (value < 0) throw new Error("Age cannot be negative");
    this._age = value;
  }
};

console.log(user.role_id); // 101
user.age = 26; // يمر عبر الـ Setter
```

---

### 3.2 إدارة المراجع، النسخ السطحي والنسخ العميق (Object Reference, Shallow Copy vs. Deep Copy)

#### 1. النمذجة الذهنية (Mental Model)
تخيل وثيقة سحابية على Google Docs؛ منح صديقك الرابط هو إعطاء **مرجع (Reference)**، حيث ينظر كلتيكما لنفس الوثيقة وأي تعديل سيظهر فوراً للطرف الآخر. أما طباعة الورقة وإعطاؤها لصديقك فهو **نسخ (Copy)**؛ حيث تصبح لديه وثيقة مستقلة تماماً لا تتأثر بتعديلاتك.

#### 2. الفروق المعمارية التأسيسية (Reference vs Shallow vs Deep Copy)

* **مساواة المراجع (Reference Equality):** متغيرات الكائنات لا تخزن البيانات ذاتها، بل تخزن **عنوان الذاكرة (Memory Address / Pointer)** للإشارة إلى مكان الكائن في كومة الذاكرة (Memory Heap). المقارنة `objA === objB` تقارن عناوين الذاكرة فقط، وليس المحتوى داخلياً!
* **النسخ السطحي (Shallow Copy):** ينشئ كائناً جديداً بنسخ المستوى الأول من الخصائص البدائية، ولكنه ينسخ **المراجع فقط** للخصائص المتداخلة (Nested Objects).
* **النسخ العميق (Deep Copy):** ينشئ كائناً جديداً كلياً ويقوم بنسخ كافة المستويات والخصائص المتداخلة متدرجاً شجرياً، قاطعاً أي ارتباط بالذاكرة الأصلية.

![Engineering diagram — 04-control-flow-data-structures 03](./assets/04-control-flow-data-structures-03.png)

#### 3. جدول طرق النسخ والمقارنة الفنية (Object Copying Taxonomy)

| طريقة النسخ (Copy Method) | نوع النسخ (Copy Type) | السلوك مع الخصائص المتداخلة | الدعم للـ Functions / Special Types |
| :--- | :--- | :--- | :--- |
| **تنسيق الإسناد المباشر (`A = B`)** | **لا يوجد نسخ (Reference Only)** | يتشارك نفس عنوان الذاكرة بالكامل | يتشارك كل شيء |
| **`Object.assign({}, obj)`** | **نسخ سطحي (Shallow Copy)** | ينسخ المراجع المتداخلة فقط | ينسخ الدوال والخصائص |
| **مشغل الانتشار (`{ ...obj }`)** | **نسخ سطحي (Shallow Copy)** | ينسخ المراجع المتداخلة فقط | ينسخ الخصائص الذاتية فقط |
| **`JSON.parse(JSON.stringify(obj))`** | **نسخ عميق جزئي (Hacky Deep Copy)** | ينسخ عميقاً بتدمير بعض الأنواع | **يفقد `Date`, `RegExp`, `undefined`, `Functions`** |
| **`structuredClone(obj)`** | **نسخ عميق قياسي (Native Deep Copy)** | نسخ عميق كلي آمن قياسياً | يدعم معظم التراكيب والأبعاد ما عدا Functions |

#### 4. التطبيق العملي بلغة TypeScript

```typescript
interface NestedConfig {
  theme: string;
  meta: { views: number };
}

const originalConfig: NestedConfig = {
  theme: "dark",
  meta: { views: 100 }
};

// 1. النسخ السطحي (Shallow Copy) باستخدام Spread
const shallowCopy: NestedConfig = { ...originalConfig };
shallowCopy.theme = "light"; // ينفصل في المستوى الأول
shallowCopy.meta.views = 999; // يغير الأصلي!! لأن المرجع متشارك في المستوى الثاني!

console.log(originalConfig.theme); // "dark" (نفذ انفصال)
console.log(originalConfig.meta.views); // 999 (تأثر بالنعديل في النسخة السطحية!)

// 2. النسخ العميق القياسي (Native Deep Copy) باستخدام structuredClone
const deepCopy: NestedConfig = structuredClone(originalConfig);
deepCopy.meta.views = 555;

console.log(originalConfig.meta.views); // 999 (بقي محصناً دون تأثر!)
```

---

### 3.3 آليات التفكيك والانتشار والجمع (Destructuring, Spread vs. Rest Operators)

#### 1. التعريف التقني (Technical Definition)
* **تفكيك البيانات (Destructuring Assignment):** بناء نحوي يسمح باستخراج القيم من المصفوفات أو الخصائص من الكائنات وتفكيكها إلى متغيرات منفصلة بأسلوب موجز.
* **مشغل الانتشار (Spread Operator `...`):** يفكك عناصر هيكل بيانات قابل للتكرار (Array/Object) وينشرها داخل هيكل جديد.
* **مشغل الجمع والراحة (Rest Operator `...`):** يجمع بقية العناصر أو الخصائص المتبقية المشتتة ويضعها داخل مصفوفة أو كائن مجتمع.

#### 2. جدول الفروق الجوهرية (Spread vs. Rest Operator)

| وجه المقارنة | مشغل الانتشار (Spread Operator) | مشغل الجمع والراحة (Rest Operator) |
| :--- | :--- | :--- |
| **السياق الموقعي (Syntax Context)** | يوضع في **جهة الاستدعاء والتخليق** (Expression / Right-Hand Side) | يوضع في **جهة التفكيك والتعريف** (Pattern / Left-Hand Side / Function Params) |
| **الوظيفة الأساسية (Core Function)** | تفكيك ونشر العناصر التجميعية وتوسيعها (`Unpacks`) | تجميع العناصر الفردية وتثبيتها في هيكل واحد (`Packs`) |
| **مثال الاستخدام** | `const arr2 = [...arr1, 4, 5];` | `const [first, ...rest] = arr1;` |

#### 3. التطبيق العملي بلغة TypeScript

```typescript
// 1. تفكيك الكائنات مع التسمية البديلة والقيم الافتراضية
interface ServerSettings {
  port?: number;
  host: string;
}

const config: ServerSettings = { host: "localhost" };

const { port: serverPort = 8080, host } = config;
console.log(serverPort); // 8080 (استخدم القيمة الافتراضية)
console.log(host); // "localhost"

// 2. تفكيك المصفوفات مع استبعاد عناصر بواحد Rest
const rgb: [number, number, number] = [255, 128, 0];
const [red, ...otherColors] = rgb;
console.log(red); // 255
console.log(otherColors); // [128, 0]

// 3. الجمع المتقدم في الخصائص (Rest in Object Destructuring)
const userRecord = { id: 1, name: "Ali", role: "Admin", email: "ali@test.com" };
const { id, ...publicProfile } = userRecord; // استبعاد id وتجميع الباقي
console.log(publicProfile); // { name: "Ali", role: "Admin", email: "ali@test.com" }
```

---

### 3.4 دوال الاستكشاف الثابتة في الكائنات (`Object.keys`, `Object.values`, `Object.entries`)

#### 1. التعريف التقني (Technical Definition)
هي دوال استكشافية ثابتة مدمجة على الفئة المرجعية `Object` تُستعمل لتحويل خصائص الكائن إلى مصفوفات قابلة للتكرار والمعالجة الوظيفية.

* **`Object.keys(obj)`:** ترجع مصفوفة تحتوي جميع أسماء الخصائص الذاتية القابلة للتعداد (`string[]`).
* **`Object.values(obj)`:** ترجع مصفوفة تحتوي جميع قيم الخصائص الذاتية (`any[]`).
* **`Object.entries(obj)`:** ترجع مصفوفة من الأزواج الثنائية `[key, value][]` القابلة للتفكيك المباشر.

```typescript
const userScores: Record<string, number> = {
  Alice: 95,
  Bob: 88,
  Charlie: 92
};

// 1. تحويل الكائن إلى مصفوفة مدخلات والتكرار عليها
for (const [name, score] of Object.entries(userScores)) {
  console.log(`Student ${name} scored ${score}`);
}

// 2. تحويل البيانات وإعادة التجميع عبر Object.fromEntries
const boostedScores = Object.fromEntries(
  Object.entries(userScores).map(([name, score]) => [name, score + 5])
);
console.log(boostedScores); // { Alice: 100, Bob: 93, Charlie: 97 }
```

---

## 04. القسم الرابع: التكامل مع static types في TypeScript (Type-Safe Data Structures)

### 4.1 نمذجة المصفوفات والكائنات باستعمال Arrays, Tuples, Interfaces, `Readonly<T>`

#### 1. النمذجة والأنواع الاستاتيكية (Static Type Modeling)
في TypeScript، تتيح الأنواع المتقدمة التحكم في أشكال المصفوفات والهياكل لضمان السلامة أثناء التطوير (Compile-Time Safety).

* **الصفوف التنسيقية (Tuples):** مصفوفات ذات طول ثابت وتسلل أنواع محدد مسبقاً لكل فهرس.
* **`Readonly<T>` و `readonly T[]`:** تمنع أي عمليات تعديلية (Mutation) مثل `push` أو `splice` أو إعادة تعيين الخصائص.

```typescript
// 1. تعريف Tuple محدد المواضع
type HTTPHeader = [name: string, value: string, statusCode: number];
const header: HTTPHeader = ["Content-Type", "application/json", 200];

// 2. مصفوفات غير قابلة للتعديل Readonly
const immutableScores: readonly number[] = [90, 85, 95];
// immutableScores.push(100); // ❌ Error: Property 'push' does not exist on type 'readonly number[]'.

// 3. نمذجة الكائنات القابلة للتوسع (Index Signatures)
interface DynamicCache {
  readonly id: string; // غير قابلة للتعديل
  [key: string]: string | number; // تسمح بخصائص نصية ورقمية إضافية
}
```

---

### 4.2 تضييق الأنواع في تدفق التحكم (Type Narrowing, Discriminated Unions)

#### 1. التعريف التقني (Technical Definition)
* **تضييق الأنواع (Type Narrowing):** قدرة فاحص الأنواع في TypeScript على تتبع آليات تدفق التحكم (`if`, `switch`, `typeof`, `in`) وتحليلها لتضييق نطاق نوع المتغير من نوع واسع (Unions) إلى نوع آمن محدد داخل كتلة الكود.
* **النقابات المميزة (Discriminated Unions):** نمط تصميم هندسي يتم فيه تزويد مجموعة من الواجهات بمفتاح حرفي مشترك (Literal Property Identifier) لتسهيل الفحص والتفرع الشرطي المحكم عبر `switch`.

```typescript
// Discriminated Union Pattern
interface LoadingState {
  status: "LOADING";
}

interface SuccessState {
  status: "SUCCESS";
  data: string[];
}

interface ErrorState {
  status: "ERROR";
  error: Error;
}

type APIState = LoadingState | SuccessState | ErrorState;

function renderUI(state: APIState): string {
  // يضيّق المحرر النوع داخل كل حالة تلقائياً بناءً على الخاصية المشتركة status
  switch (state.status) {
    case "LOADING":
      return "Spinner Active...";
    case "SUCCESS":
      return `Items Count: ${state.data.length}`; // آمن: data معرفة هنا حصراً
    case "ERROR":
      return `Error: ${state.error.message}`; // آمن: error معرفة هنا حصراً
  }
}
```

---

## 05. القسم الخامس: مراجعة واستيعاب المفاهيم (Review & Mastery)

### 5.1 الأفكار الرئيسية (Key Takeaways)

1. **طبيعة تدفق التحكم:** ينفذ JavaScript الكود تسلسلياً، وتوفر العبارات الشرطية وحلقات التكرار الآليات الكفيلة بتحويل المسارات أو تكرارها بناءً على التقييمات المنطقية.
2. **`for...of` مقابل `for...in`:** استخدم `for...of` للتكرار على قيم المصفوفات والهياكل القابلة للتكرار، وتجنب استخدام `for...in` للمصفوفات لأنها تتجول على مفاتيح الخصائص النصية وتمر على السلسلة التكافؤية (`Prototype Chain`).
3. **تراكيب الذاكرة للمصفوفات:** المصفوفات في JavaScript هي كائنات متخصصة؛ تمثل محركات V8 المصفوفات المتصلة كـ `Fast Elements` بينما تحول المصفوفات المخلخلة (Sparse Arrays) التي تحتوي فجوات (Holes) إلى `Dictionary Elements`.
4. **تعديل الذاكرة (Mutation vs Immutability):** تذكر أن دوال المصفوفات تُقسم إلى معدّلة للذاكرة الأصلية (`push`, `pop`, `shift`, `unshift`, `splice`, `sort`) ودوال مرجعة لنُسخ جديدة (`slice`, `concat`, `map`, `filter`).
5. **النسخ السطحي والعميق:** مشغل الانتشار (`...`) و `Object.assign` ينفذان نسخاً سطحياً ينفصل في المستوى الأول فقط ويتشاركان مرجع الخصائص المتداخلة. للنسخ العميق الشامل يُفضل استخدام `structuredClone()`.
6. **سلامة TypeScript:** توفر TypeScript نمذجة استاتيكية تمنع أخطاء البناء، وتستخدم ميزاتها مثل `Discriminated Unions` للتحقق المحكم داخل عبارات التحكم الشاملة.

---

### 5.2 القاموس التقني الشامل (Technical Glossary)

| المصطلح التقني (Technical Term) | الشرح والتعريف باللغة العربية |
| :--- | :--- |
| **Control Flow** | **تدفق التحكم:** الترتيب التسلسلي والشرطي الذي ينفذ به المحرك التعليمات البرمجية. |
| **Sparse Array** | **المصفوفة المخلخلة:** مصفوفة تحتوي فجوات غير مخصصة في الذاكرة (Array Holes) بين فهارسها. |
| **Mutating Methods** | **الدوال المعدِّلة:** الدوال التي تقوم بتعديل البيانات والمحتوى المباشر داخل الذاكرة الأصلية. |
| **Immutable Methods** | **الدوال غير المعدِّلة:** الدوال التي تترك البيانات الأصلية كما هي وتنتج نُسخاً جديدة. |
| **Shallow Copy** | **النسخ السطحي:** نسخ المستوى الأول من الخصائص مع الإبقاء على مراجع الكائنات المتداخلة. |
| **Deep Copy** | **النسخ العميق:** نسخ الهيكل بالكامل شجرياً وقاطعاً لأي ارتباط بالذاكرة الأصلية. |
| **Discriminated Union** | **النقابات المميزة:** نمط نمذجة في TS يستخدم علامة نصية مشتركة لتضييق الأنواع في الشروط. |
| **Higher-Order Array Methods** | **دوال المصفوفات العالية:** دوال تقبل دوال أخرى كـ Callbacks لمعالجة العناصر والتكرار عليها. |

---

### 5.3 أسئلة اختبار الفهم والتحليل (Knowledge Check Questions & Scenarios)

#### Q1: تتبع مخرجات الكود المنطقي للتفكيك والنسخ السطحي
ما هي المخرجات الدقيقة للتنفيذ التالي؟ ولماذا؟

```typescript
const original = { a: 1, b: { c: 2 } };
const clone = { ...original };

clone.a = 10;
clone.b.c = 20;

console.log(original.a);
console.log(original.b.c);
```
* **الإجابة والتحليل:** 
  - `original.a` ستطبع `1` (أن الخاصية `a` نوع بدائي انصل في المستوى الأول للنسخ السطحي).
  - `original.b.c` ستطبع `20` (لأن الخاصية `b` كائن متداخل، ومشغل الانتشار ينفذ نسخاً سطحياً Shallow Copy فقط، بالتالي تشارك المتغيران نفس مرجع الكائن `b` في كومة الذاكرة).

---

#### Q2: تحليل السلوك التكراري وحالة المصفوفات المخلخلة (Sparse Arrays)
تأمل الكود التالي واشرح الفروق في مخرجات التكرار:

```typescript
const arr = [10, , 30]; // مصفوفة مخلخلة تحتوِي Hole عند الفهرس 1

arr.forEach(x => console.log("A:", x));
for (const x of arr) console.log("B:", x);
```
* **الإجابة والتحليل:**
  - `forEach` ستطبع: `A: 10` ثم `A: 30` (تتجاهل الفجوات الخالية Holes كلياً ولا تنفذ callback عليها).
  - `for...of` ستطبع: `B: 10` ثم `B: undefined` ثم `B: 30` (لأن بروتوكول Iterator يقرأ الخانات المخلخلة ويحول قيمتها المرجعة إلى `undefined`).

---

#### Q3: المقارنة البرمجية والتعقيد الزمني بين `shift()` و `pop()`
لماذا يُفضل معمارياً استخدام `pop()` لإزالة العناصر من الأطراف بدلاً من `shift()` عند معالجة المصفوفات الضخمة؟
* **الإجابة والتحليل:**
  - دالة `pop()` تعمل بتعقيد زمني ثابت $O(1)$؛ لأنها تقم بحذف العنصر الأخير وتعديل طول المصفوفة دون مساس بباقي العناصر.
  - بينما دالة `shift()` تعمل بتعقيد زمني خطي $O(n)$؛ لأن إزالة العنصر الأول عند الفهرس 0 تتطلب إزاحة (Re-indexing) كافة العناصر المتبقية في المصفوفة خطوة واحدة إلى اليسار لضبط الفهارس.

---

### 5.4 المراجع والاستشهادات (References & Source Index)

تم استخراج وتوثيق جميع المفاهيم والرموز الواردة في هذا الفصل بدقة من المصادر والوثائق التالية:

1. **JS & TS & Node.js Compressed Material (المصدر الرئيسي بالدفتر):**
   - **عبارات التحكم والحلقات (`for`, `while`, `switch`):** الملاحظات ص 6، 7.
   - **تراكيب المصفوفات والدوال العالية (`map`, `filter`, `reduce`, `splice`, `slice`):** الملاحظات ص 10، 11، 12.
   - **الكائنات، المراجع، التفكيك والنسخ (`Objects`, `Destructuring`, `Spread/Rest`):** الملاحظات ص 13، 14، 15.
   - **آليات الذاكرة والربط المرجعي (Heap Memory Allocation & Reference Types):** الملاحظات ص 4، 5.
2. **ECMA-262 Language Specification:**
   - التوثيق القياسي لـ Iteration Protocols و Array Prototype Internal Methods.
3. **TypeScript Official Documentation:**
   - الدليل الرسمي لـ Type Narrowing, Discriminated Unions, و Tuples.

## Official references — cross-check

- [developer.mozilla.org — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [developer.mozilla.org — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)
