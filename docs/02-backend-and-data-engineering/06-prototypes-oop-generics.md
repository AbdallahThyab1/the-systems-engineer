---
title: "Prototypes, OOP & Generics"
sidebar_label: "Prototypes, OOP & Generics"
sidebar_position: 7
description: "Prototypes, OOP & Generics"
---

**SPRINT 02 / REFERENCE 06**

المصدر الأساسي: `06-Prototypes-OOP-and-Generics.md` من node.zip؛ جرى تنظيم الفصل وتكييفه مع Docusaurus. الأمثلة تعليمية مستقلة، والأمثلة التي تتعمد خطأ النوع ليست برامج إنتاجية.

:::note[Engineering corrections]
الـ Class مبنية على Prototype delegation لكن لها semantics إضافية؛ لا تساوي Constructor Function في كل السلوكيات. `private` في TypeScript قيد فحص ساكن، بينما `#field` خصوصية Runtime. `interface` وGenerics تُمحى؛ Regular enums قد تولّد كودًا. `instanceof` يتبع prototype chain وقد يختلف عبر realms أو عند تخصيص `Symbol.hasInstance`.
:::

## 01. القسم الأول: الأنماط الأولية وآلية الوراثة في JavaScript (Prototypes & Prototypal Inheritance)

### 1.1 بناء الكائنات وسلوك المراجع والتأطير (Object Architecture, References & Behavior)

#### 1. النمذجة الذهنية (Mental Model)
تخيل الكائن (Object) كخزانة خريطة مفاتيح رقمية (Key-Value Map) مخزنة في **كومة الذاكرة (Memory Heap)**. المتغير لا يحمل محتويات الخزانة ذاتها، بل يحمل "بطاقة عنوان الذاكرة" (Memory Reference / Pointer) التي تشير إلى موقع الخزانة. عند تمرير الكائن أو نسخ المتغير، فأنت تكرر بطاقة العنوان فقط، وبالتالي فإن أي تعديل محتويات الخزانة عبر إحدى البطاقات سينعكس فوراً على كافة البطاقات الأخرى.

#### 2. التعريف التقني (Technical Definition)
* **الكائن (Object):** هيكل بيانات مركب مرجعي (Non-Primitive Reference Type) يتكون من أزواج مفاتيح وقيم (Properties & Methods).
* **مرجع الذاكرة (Memory Reference):** عنوان الذاكرة الهاشمي في Heap الذي تشير إليه متغيرات الكائن في Stack.
* **دوال الوصول والتعديل (Getters & Setters):** خصائص وصول خاصة (`get` و `set`) تتيح اعتراض قراءة الخصائص أو كتابتها لتطبيق منطق حماية أو احتساب ديناميكي.

```typescript
// هيكل كائن يجمع الخصائص ودوال الوصول والتعديل
interface UserAccount {
  firstName: string;
  lastName: string;
  readonly fullName: string; // Getter-only behavior
}

const user = {
  firstName: "Abdallah",
  lastName: "Ali",
  
  // Accessor Properties (Getter)
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  },

  // Accessor Properties (Setter)
  set fullName(name: string) {
    const parts = name.split(" ");
    this.firstName = parts[0] || "";
    this.lastName = parts[1] || "";
  }
};

console.log(user.fullName); // Output: "Abdallah Ali"
user.fullName = "Sarah Ahmed";
console.log(user.firstName); // Output: "Sarah"
```

#### 3. لماذا تكمن أهمية هذه المفاهيم؟ (Why It Exists)
تعتبر الكائنات في JavaScript اللبنة الأساسية لبناء هياكل البيانات المعقدة والوحدات البرمجية. تفصل مرجعية الكائنات بين مكان التخزين في الذاكرة ومكان الاستدعاء، مما يوفر كفاءة عالية في نقل البيانات كبيرة الحجم دون الحاجة لنسخها في الذاكرة.

---

### 1.2 كائنات الأنماط الأولية وسلسلة الأنماط والتظليل (Prototype Objects, Prototype Chain & Property Shadowing)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **سلسلة الأنماط الأولية (Prototype Chain)** كشجرة عائلة لوراثة المهارات: إذا طلبت من طفل (كائن) أداء مهارة معينة ولم يكن يعلمها، يسأل والده (الكائن الأب `[[Prototype]]`). وإذا لم يكن الوالد يعلمها، يسأل الجد (`Object.prototype`) وصولاً إلى أعلى الشجرة (`null`). إذا لم يجدها في أي مستوى، يعلن النظام عدم وجودها (`undefined`).

#### 2. التعريف التقني (Technical Definition)
* **النمط الأولي (`[[Prototype]]` / `__proto__`):** رابط مخفي (Internal Slot) يشار إليه بـ `[[Prototype]]` يربط الكائن بكائن آخر يسمى النمط الأولي لتشارك الخصائص والدوال.
* **سلسلة الأنماط الأولية (Prototype Chain):** تسلسل المراجع المترابطة بين الكائنات التي يبحث فيها المحرك عن الخصائص والدوال بالتتابع.
* **تظليل الخصائص (Property Shadowing):** تعريف خاصية جديدة بنفس اسم خاصية موجودة في النمط الأولي على الكائن الابن مباشرة، مما يؤدي إلى حجب خاصية الاب عن البحث دون تعديلها في الأب.

![Engineering diagram — 06-prototypes-oop-generics 01](./assets/06-prototypes-oop-generics-01.png)

#### 3. كيف تعمل المنظومة؟ (How It Works)
عند محاولة الوصول إلى خاصية `obj.key`:
1. يفحص المحرك ما إذا كانت الخاصية موجودة كـ **Own Property** على الكائن ذاته.
2. إذا لم يجدها، يتبع رابط `[[Prototype]]` للذهاب للكائن النمط الأولي الفعلي.
3. يستمر في الصعود عبر Prototype Chain حتى يجد الخاصية أو يصل إلى `Object.prototype.[[Prototype]]` الذي يشير إلى `null`.
4. عند تعيين قيمة لخاصية (`obj.key = value`)، يتم إنشاؤها وتخزينها على الكائن الابن مباشرة (Property Shadowing)، ولا تـُعدل على النمط الأولي للأب.

```typescript
// تشريح آلية Property Shadowing
const vehiclePrototype = {
  wheels: 4,
  drive(): void {
    console.log("Driving vehicle on wheels:", this.wheels);
  }
};

const bicycle = Object.create(vehiclePrototype);
// تظليل الخاصية wheels للدرجة الابن فقط
bicycle.wheels = 2; 

console.log(bicycle.wheels); // Output: 2 (من الكائن الابن مباشرة - Shadowed)
console.log(vehiclePrototype.wheels); // Output: 4 (الخاصية الأصلية في الأب لم تتأثر)
```

> **توضيح هندسي:**
> تختلف الخاصية `prototype` الموجودة على الدوال البانية (like `Array.prototype` or `Function.prototype`) عن الرابط الداخلي `[[Prototype]]` (أو `__proto__`) الموجود على جميع الكائنات. الخاصية `prototype` على الدالة البانية هي الكائن الذي سيُربط كـ `[[Prototype]]` لأي كائن جديد يتم إنشاؤه باستخدام تلك الدالة بواسطة المشغل `new`.

---

### 1.3 الدوال البانية وآلية عمل المشغل `new` وتحديد النوع بـ `instanceof` (Constructor Functions, `new` Operator Internal Steps & `instanceof`)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **الدالة البانية (Constructor Function)** كقالب الصب في المصنع، والمشغل **`new`** هو الذراع الآلية التي تأخذ القالب، تنشئ قطعة بلاستيكية جديدة فارغة، تربطها بالتعليمات وتمررها للدالة لتهيئتها، ثم تسلمك المنتج النهائي جاهزاً.

#### 2. التعريف التقني (Technical Definition)
* **الدالة البانية (Constructor Function):** دالة عادية تُستدعى بواسطة المشغل `new` لبناء وإنشاء كائنات متعددة ذات بنية وتصرفات موحدة (تُكتب بحرف كبير تماشياً مع قواعد التسمية مثل `User`).
* **المشغل `new`:** مشغل لغوي يقوم بأربع خطوات تنفيدية دقيقة داخل المحرك لإعادة كائن جديد مرتقب.
* **المشغل `instanceof`:** مشغل فحص ينظر في Prototype Chain للكائن ليتأكد مما إذا كانت الخاصية `prototype` للدالة البانية تقع في أي مكان على سلسلة الأنماط الأولية لذلك الكائن.

#### 3. خطوات تنفيذ المشغل `new` الأربع (The 4 Internal Steps of `new`):
1. **إنشاء كائن فارغ جديد:** تخصيص كائن جديد في كومة الذاكرة `const newObj = {}`.
2. **ربط النمط الأولي (Prototype Binding):** ضبط الكائن الجديد ليصبح `newObj.[[Prototype]] = ConstructorFunction.prototype`.
3. **ربط الكلمة المفتاحية `this` والتنفيذ:** استدعاء الدالة البانية مع ربط `this` بالكائن الجديد المُنقضي وإمساك الخصائص.
4. **إعادة الكائن:** إذا أعادت الدالة البانية كائناً صريحاً (Object)، يتم إرجاعه؛ وإلا يتم إرجاع الكائن التلقائي الجديد المتكون في الخطوة 1.

```typescript
// دالة بانية تقليدية
function Person(this: any, name: string, age: number) {
  this.name = name;
  this.age = age;
}

Person.prototype.sayHello = function(): void {
  console.log(`Hello, I am ${this.name}`);
};

// محاكاة سريعة لما يفعله المشغل new برمجياً
function customNew(Constructor: any, ...args: any[]) {
  // Step 1 & 2: إنشاء الكائن وربط الـ Prototype
  const instance = Object.create(Constructor.prototype);
  // Step 3: التنفيذ وربط this
  const result = Constructor.apply(instance, args);
  // Step 4: الإرجاع
  return (typeof result === 'object' && result !== null) ? result : instance;
}

const p1 = new (Person as any)("Ali", 25);
console.log(p1 instanceof Person); // Output: true
```

---

## 02. القسم الثاني: البرمجة كائنية التوجه وفئات ES6 (Object-Oriented Programming & ES6 Classes)

### 2.1 البنية الهيكلية لفئات ES6، المنشئات والمُعدّلات (ES6 Classes, Constructors, Fields & Access Modifiers)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **فئات ES6 (Classes)** كغلاف أنيق ورسومات هندسية حديثة فوق نظام الأنماط الأولية القديم (Syntactic Sugar). تمنحك الفئات طريقة منظمة وقريبة من اللغات الأخرى لكتابة الدوال البانية والخصائص والمُعدّلات دون تغيير حقيقة أن JavaScript تعمل تحت الكواليس بنظام Prototypes.

#### 2. التعريف التقني (Technical Definition)
* **الفئة (Class):** هيكل ES6 يجمع البيانات (Fields) والوظائف (Methods) والمنشئ (Constructor) في وحدة بناء واحدة.
* **المُعدّلات في TypeScript (Access Modifiers):**
  - **`public`:** متاح للوصول من أي مكان (Default).
  - **`protected`:** متاح فقط داخل الفئة ذاتها والفئات المترادفة الوارثة منها (`subclasses`).
  - **`private`:** متاح فقط داخل الفئة ذاتها في TypeScript (تُمحى أصلها وقت التجميع).
  - **`#private` (Private Fields native in JS):** حقول خاصة حقيقية على مستوى المحرك تُسبق بـ `#` ولا يمكن الوصول إليها من الخارج حتى بعد التجميع إلى JavaScript.

```typescript
class BankAccount {
  // Public Field
  public readonly accountId: string;
  
  // Protected Field (Accessible in subclass)
  protected balance: number;
  
  // ECMAScript Native Private Field (Hard Boundary at Runtime)
  #pinCode: number;

  constructor(accountId: string, initialBalance: number, pin: number) {
    this.accountId = accountId;
    this.balance = initialBalance;
    this.#pinCode = pin;
  }

  public deposit(amount: number): void {
    if (amount > 0) {
      this.balance += amount;
    }
  }

  // Private method inspecting ECMAScript Private Field
  #verifyPin(pin: number): boolean {
    return this.#pinCode === pin;
  }

  public getBalance(pin: number): number | string {
    if (this.#verifyPin(pin)) {
      return this.balance;
    }
    return "Invalid PIN Access Denied";
  }
}
```

---

### 2.2 الوراثة الفئوية والربط المتفوق (`extends`, `super` & Class Inheritance Mechanics)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **الوراثة الفئوية (Class Inheritance)** مثل بناء نموذج سيارة سباق كهربائية بناءً على المخطط الأساسي للسيارات العامة: تأخذ كافة الخصائص العامة وتضيف خصائص البطاريات المحسنة، وتستخدم الكلمة المفتاحية **`super`** للاتصال بشركة التصنيع الأم لتهيئة الأساس أولاً قبل تركيب التعديلات الخاصة.

#### 2. التعريف التقني (Technical Definition)
* **المشغل `extends`:** يربط الفئة الابن (Subclass) بالفئة الأم (Superclass) معنوياً وعملياً على مستوى الأنماط الأولية.
* **الكلمة المفتاحية `super`:** 
  - في المنشئ (`constructor`): تُستدعى كـ `super(...args)` لتهيئة منشئ الفئة الأم، ويجب استدعاؤها **قبل** استخدام الكلمة المفتاحية `this` داخل الابن.
  - في الدوال (`methods`): تُستخدم `super.methodName()` لاستدعاء وتنفيذ دالة موروثة من الفئة الأم.

```typescript
class Animal {
  constructor(public name: string) {}

  public makeSound(): void {
    console.log(`${this.name} makes a generic sound.`);
  }
}

class Dog extends Animal {
  public breed: string;

  constructor(name: string, breed: string) {
    // ⚠️ يجب استدعاء super() أولاً لإنشاء وتأطير this من الفئة الأم
    super(name);
    this.breed = breed;
  }

  // Override / إعادة كتابة الدالة مع الحفاظ على امتداد الأم
  public override makeSound(): void {
    super.makeSound(); // استدعاء دالة الأم
    console.log(`${this.name} barks loudly!`);
  }
}

const dog = new Dog("Buddy", "Golden Retriever");
dog.makeSound();
// Output:
// "Buddy makes a generic sound."
// "Buddy barks loudly!"
```

---

### 2.3 الركائز الأربع للبرمجة كائنية التوجه (Encapsulation, Abstraction, Polymorphism & Inheritance)

#### 1. جدول مقارنة ركائز البرمجة كائنية التوجه (OOP Pillars Taxonomy)

| الركيزة (Pillar) | المعنى التقني (Technical Meaning) | الهدف الهندسي (Engineering Objective) | كيفية التطبيق في TypeScript / JS |
| :--- | :--- | :--- | :--- |
| **التغليف (Encapsulation)** | إخفاء تفاصيل البيانات الداخلية وحمايتها من التعديل العشوائي الخارجي عبر الواجهات العامة. | حماية حالة الكائن ومنع التداخل غير المقيد. | استخدام `private`, `protected`, وحقول `#private` مع تقديم Setters/Getters. |
| **التجريد (Abstraction)** | إخفاء تعقيدات الآليات التنفيذية وإظهار الواجهات والمزايا الأساسية فقط للمستخدم. | تقليل التعقيد البرمجي والتركيز على استخدام النظام. | استخدام `abstract class` و `interface` لتحديد العقود دون كتابة تفاصيل التنفيذ. |
| **تعدد الأشكال (Polymorphism)** | قدرة الكائنات المختلفة على الاستجابة لنفس الاستدعاء أو الدالة بطرق تنفيدية متناسبة مع نوع كل كائن. | مرونة النظام وتوسيع الكود دون تعديل المستدعي. | إمكانية إعادة كتابة الدوال (`Method Overriding`) واستهلاك الواجهات الموحدة. |
| **الوراثة (Inheritance)** | آلية تتيح لفئة جديدة إعادة استخدام واكتساب خصائص ودوال فئة موجودة سابقاً. | إعادة استخدام الشيفرة وتجنب التكرار (DRY). | استخدام المشغل `extends` لبناء علاقات الفئات الأب والابن. |

```typescript
// مثال تطبيقي يستعرض التجريد وتعدد الأشكال
abstract class PaymentProcessor {
  // Abstraction: دالة مجردة بدون جسم تنفيذي
  abstract processPayment(amount: number): boolean;

  public logTransaction(amount: number): void {
    console.log(`Processing transaction of $${amount}`);
  }
}

class CreditCardProcessor extends PaymentProcessor {
  // Polymorphism: تنفيذ متصل بـ CreditCard
  processPayment(amount: number): boolean {
    this.logTransaction(amount);
    console.log("Charging credit card via Payment Gateway...");
    return true;
  }
}

class CryptoProcessor extends PaymentProcessor {
  // Polymorphism: تنفيذ متصل بـ Crypto
  processPayment(amount: number): boolean {
    this.logTransaction(amount);
    console.log("Signing and broadcasting Blockchain transaction...");
    return true;
  }
}

// استهلاك تعدد الأشكال مرجعيًا
function executeOrder(processor: PaymentProcessor, amount: number) {
  processor.processPayment(amount);
}

executeOrder(new CreditCardProcessor(), 150);
executeOrder(new CryptoProcessor(), 300);
```

---

### 2.4 الواجهات، الفئات المجرّدة، والتركيب مقابل الوراثة (Interfaces, Abstract Classes & Composition vs Inheritance)

#### 1. الواجهة (`interface`) مقابل الفئة المجرّدة (`abstract class`):
- **`interface`:** عقد نقي 100% يحدد الأشكال دون أي كود تنفيذي أو قيم أولية. يُزال تماماً وقت التجميع (Compile-Time only).
- **`abstract class`:** فئة هجينة تحتوي على دمج بين الواجهات المجرّدة (`abstract methods`) والدوال المنفذة بالفعل (`concrete methods`). تظل موجودة في الكود المجمع وتعمل كـ Prototype.

#### 2. التركيب مقابل الوراثة (Composition vs Inheritance):
- **الوراثة (Inheritance - "Is-A"):** علاقة صلبة ("الكلب **هو** حيوان"). تزيد من التداخل والانغلاق (Tight Coupling)، وتغيير الأب يؤثر على كافة الأبناء.
- **التركيب (Composition - "Has-A"):** علاقة مرنة ("السيارة **لديها** محرك"). يتم تجميع وتمرير السلوكيات كقطع قابلة للتبديل، وهو النمط الأفضل هندسياً لزيادة مرونة واختبار النظام.

```typescript
// نمط التركيب (Composition Pattern over Inheritance)
interface Flyer {
  fly(): void;
}

interface Swimmer {
  swim(): void;
}

class JetPackFlyer implements Flyer {
  fly(): void { console.log("Flying with jetpack!"); }
}

class BasicSwimmer implements Swimmer {
  swim(): void { console.log("Swimming in water!"); }
}

// الكائن يتكون من أجزاء بدلاً من وراثة سلالة صلبة
class Superhero {
  constructor(
    private flyer: Flyer,
    private swimmer: Swimmer
  ) {}

  performAction(): void {
    this.flyer.fly();
    this.swimmer.swim();
  }
}

const hero = new Superhero(new JetPackFlyer(), new BasicSwimmer());
hero.performAction();
```

---

## 03. القسم الثالث: الأنواع المعممة في TypeScript (Generics & Type-Safe Abstractions)

### 3.1 مفهوم Generics والفرق بينها وبين `any` و Union Types (Generic Concept, Generic vs `any` vs Unions)

#### 1. النمذجة الذهنية (Mental Model)
تخيل **Generics** مثل "متغيرات للأنواع" (Variables for Types). بدلاً من تثبيت أن الدالة تقبل أرقاماً فقط أو نصوصاً فقط، أنت تضع حافطة أو متغيراً نمطياً (مثل `<T>`) يتم تعبئته بنوع البيانات الفعلي الذي يمرره المستخدم عند استدعاء الدالة، تماماً كما تمرر المعاملات لقيم الدالة.

#### 2. التمييز الهندسي الدقيق (Comparative Matrix):

| المفهوم | الأمان النمطي (Type Safety) | الاحتفاظ بالعلاقة النمطية (Type Relationship) | مرونة الاستخدام |
| :--- | :--- | :--- | :--- |
| **`any`** | ❌ معدوم (يوقف نظام التدقيق النمطي) | ❌ يضيع نوع المخرجات وتصبح `any` | عالية جدًا ولكنها خطرة |
| **Union (`A \| B`)** | ⚠️ محدود بالأنواع المحددة مسبقًا | ❌ لا يربط نوع المخرجات بنوع المدخلات الممرر | محدد بقائمة ثابتة |
| **Generics (`<T>`)** | 🔑 أمان نمطي كامل 100% | 🔑 يحتفظ بنفس النوع للمخرجات بناءً على المدخلات | مرونة عالية بدون تساهل |

```typescript
// استخدام any - يفقد الأمان النمطي
function identityAny(arg: any): any {
  return arg;
}
const res1 = identityAny("Hello"); // Type is any!

// استخدام Generics - يحافظ على الأمان والربط النمطي
function identityGeneric<T>(arg: T): T {
  return arg;
}
const res2 = identityGeneric("Hello"); // Type is string explicitly!
const res3 = identityGeneric(42);      // Type is number explicitly!
```

---

### 3.2 الدوال والواجهات والفئات المعممة (Generic Functions, Interfaces & Classes)

تسمح Generics بإنشاء مجمعات هياكل بيانات ودوال قابلة لإعادة الاستخدام عبر أنواع متعددة مع ضمان الصرامة النمطية الكاملة.

```typescript
// 1. Generic Interface
interface ApiResponse<DataPayload> {
  status: number;
  message: string;
  data: DataPayload;
}

// 2. Generic Class (Data Structure: Queue)
class Queue<T> {
  private items: T[] = [];

  public enqueue(item: T): void {
    this.items.push(item);
  }

  public dequeue(): T | undefined {
    return this.items.shift();
  }
}

// استخدام الفئة والواجهة المعممة
interface UserDTO {
  id: number;
  username: string;
}

const userQueue = new Queue<UserDTO>();
userQueue.enqueue({ id: 1, username: "Abdallah" });

const userResponse: ApiResponse<UserDTO> = {
  status: 200,
  message: "Success",
  data: { id: 1, username: "Abdallah" }
};
```

---

### 3.3 قيود الأنواع المعممة واختفاء الأنواع وقت التنفيذ (Generic Constraints with `extends` & Type Erasure)

#### 1. قيود الأنواع المعممة (Generic Constraints):
أحياناً نريد أن تكون Generics مرنة ولكن بشرط أن يمتلك النوع الممرر خصائص معينة (مثل الامتلاك لخاصية `.length` أو `.id`). نستخدم الكلمة المفتاحية **`extends`** لتطبيق القيود النمطية (Type Constraints).

#### 2. اختفاء الأنواع وقت التنفيذ (Type Erasure of Generics):
أنواع Generics (مثل `<T>`) هي ميزة خاصة بـ **Compile-Time** في TypeScript فقط. عند التجميع إلى JavaScript، تُمحى جميع الوسوم النمطية `<T>` كلياً من الشفرة، ولا تترك أي أثر في الذاكرة أو محرك التنفيذ وقت Runtime.

```typescript
// قيد نمطي: يجب أن يحتوي التمرير على خاصية length من نوع number
interface Lengthwise {
  length: number;
}

function logLength<T extends Lengthwise>(item: T): T {
  console.log(`Length is: ${item.length}`);
  return item;
}

logLength("Hello World"); // OK (String has .length)
logLength([1, 2, 3, 4]);  // OK (Array has .length)
// logLength(123);        // ❌ Error: number does not have .length property
```

```text
// الشفرة المجمعة الناتجة بـ TypeScript (توضيح اختفاء الأنواع Type Erasure)
function logLength(item) {
    console.log("Length is: " + item.length);
    return item;
}
```

---

## 04. القسم الرابع: مراجعة واستيعاب المفاهيم (Review & Mastery)

### 4.1 الأفكار الرئيسية (Key Takeaways)

1. JavaScript هي لغة قائمة على **الأنماط الأولية (Prototypal Language)**؛ وتعتبر الفئات (Classes) مجرد غلاف بنيوي أنيق (Syntactic Sugar) يعمل فوق سلاسل الأنماط الأولية.
2. تـُربط جميع الكائنات بسلسلة من الأنماط تنتهي بـ `Object.prototype` ثم `null`. يتم البحث عن الخصائص صعوداً عبر هذه السلسلة.
3. يقوم المشغل **`new`** بأربع خطوات تنفيدية: إنشاء كائن فارغ، ربط النمط الأولي `[[Prototype]]` بالخاصية `prototype` للدالة البانية، استدعاء الدالة مع ربط `this` الكائن، وإعادة الكائن.
4. يقدم TypeScript مُعدّلات الوصول (`public`, `protected`, `private`) أثناء التجميع فقط، بينما توفر لغة JavaScript الحقول الخاصة الحقيقية والمحمية على مستوى المحرك عبر السابقة `#private`.
5. يُفضل استخدام **التركيب على الوراثة (Composition over Inheritance)** لزيادة مرونة الأنظمة واستقلالية المكونات وتجنب التعقيدات الناتجة عن شجرات الوراثة العميقة.
6. توفر **Generics** أماناً نمطياً كاملاً وإعادة استخدام عالي الشفرة دون التنازل عن علاقة البيانات، مع اختفائها كلياً وقت التنفيذ (Type Erasure).

---

### 4.2 القاموس التقني الشامل (Technical Glossary)

| المصطلح التقني (Technical Term) | الشرح المباشر بالعربية |
| :--- | :--- |
| **Prototypal Inheritance** | الوراثة القائمة على الأنماط الأولية؛ آلية مشاركة الخصائص بين الكائنات عبر سلاسل المراجع. |
| **Prototype Chain** | سلسلة الأنماط الأولية؛ مسار البحث المرجعي الذي يتتبعه المحرك للوصول للخصائص والمستدعيات. |
| **Property Shadowing** | تظليل الخصائص؛ تعريف خاصية على الكائن الابن تحجب خاصية بنفس الاسم في النمط الأولي الأب. |
| **Syntactic Sugar** | محفزات بناء نحوية؛ صيغ تسهيل كتابية في اللغة لا تغير من آلية عملها الداخلية أصلًا. |
| **Access Modifiers** | مُعدّلات الوصول؛ كلمات مفتاحية تضبط نطاق الوصول للخصائص والدوال (`public`, `private`, `protected`). |
| **Polymorphism** | تعدد الأشكال؛ قدرة الأشكال المختلفة على الاستجابة لنفس الاستدعاء بآليات تنفيذية تتناسب مع كل شكل. |
| **Composition** | التركيب؛ نمط تصميمي يهدف لبناء الأنظمة عبر تجميع قطع ومكونات بدلاً من وراثتها. |
| **Generics** | الأنواع المعممة؛ ميزِة نمطية تتيح إنشاء مكونات تعمل مع أنواع متعددة مع الحفاظ على الأمان النمطي. |
| **Type Erasure** | مسح/إزالة الأنواع؛ عملية حذف جميع التوصيفات والأنواع الخاصة بـ TypeScript أثناء تجميعها إلى JavaScript. |

---

### 4.3 أسئلة اختبار الفهم والتحليل (Knowledge Check Questions & Scenarios)

#### س1: ما الذي يحدث عند تنفيذ الكود التالي؟ وضح السلوك بالتفصيل مع ذكر الأسباب:
```typescript
function Device(this: any, name: string) {
  this.name = name;
}
Device.prototype.showName = function() {
  console.log(this.name);
};

const d1 = new (Device as any)("Laptop");
d1.name = "Desktop";
d1.showName();
```
* **الإجابة:** يطبع الكود `"Desktop"`. السبب هو أنه عند تغيير `d1.name = "Desktop"` فإنك تقوم بتعديل الخاصية المباشرة الموجودة على الكائن `d1`. وعند استدعاء `d1.showName()`، يتم العثور على الدالة في `Device.prototype` وتنفذ مع ربط `this` بالكائن `d1` لتقرأ خاصية `name` المعدلة حديثاً.

#### س2: قارن بين استخدام الحقل الخاص المنطقي لـ TypeScript `private x: number` والحقل الخاص المباشر بـ TypeScript `#x: number`. ما الفرق الرئيسي بينهما وقت التشغيل (Runtime)؟
* **الإجابة:** 
  - `private x: number` تمنع الوصول للخاصية أثناء التجميع فقط في TypeScript، ولكن بعد التجميع يتحول الكود إلى JavaScript عادية وتصبح الخاصية `x` عامة ومتاحة للوصول وقت التشغيل.
  - `#x: number` حقل خاص حقيقي على مستوى محرك JavaScript ذو حد صارم (Hard Boundary) يمنع الوصول للخاصية من خارج الفئة سواء وقت التجميع أو وقت التشغيل في Runtime وتثير خطأ SyntaxError عند محاولة ذلك.

#### س3: لماذا يُفضل استخدام Generics على استخدام `any` في الدوال التي تتعامل مع بيانات مرنة؟
* **الإجابة:** لأن `any` يلغي التدقيق النمطي كلياً ويجعل نوع القيمة المرجعة `any` مفصولة عن نوع المدخلات، مما يمنع التحقق من الأخطاء أثناء التطوير. أما Generics فيحتفظ بالعلاقة النمطية الدقيقة بين نوع المدخلات ونوع المخرجات دون التنازل عن الأمان النمطي (Type Safety).

---

### 4.4 المراجع والاستشهادات (References & Source Index)

تم استخراج وتوثيق مفاهيم هذا الفصل بدقة من المصادر والوثائق المعتمدة التالية:

1. **JS & TS & Node.js Compressed Material (المصدر الرئيسي بالدفتر):**
   - **الأنماط الأولية وسلسلة Prototype Chain:** الملاحظات ص 10، 11.
   - **الدوال البانية وعمل المشغل `new`:** الملاحظات ص 12، 13.
   - **فئات ES6 ومُعدّلات الوصول والوراثة:** الملاحظات ص 14، 15.
   - **Generics والقيود النمطية في TypeScript:** الملاحظات ص 34، 35.
2. **ECMA-262 Language Specification:**
   - التوثيق القياسي لـ Ordinary Object Internal Methods and Slots (`[[Prototype]]`).
3. **TypeScript Official Documentation:**
   - الدليل الرسمي لـ Generics, Classes, and Type System Mechanics.

## Official references — cross-check

- [www.typescriptlang.org — classes.html](https://www.typescriptlang.org/docs/handbook/2/classes.html)
- [www.typescriptlang.org — generics.html](https://www.typescriptlang.org/docs/handbook/2/generics.html)
