---
title: "Type Modeling & Language Reference"
sidebar_label: "Type Modeling & Language Reference"
sidebar_position: 12
description: "Type Modeling & Language Reference"
---

**SPRINT 02 / TYPESCRIPT REFERENCE**

هذا الفصل يكمل المواضيع 1–9 و17–18 و35–41 من التفريغ الشامل التي تتوزع على الفصول السابقة. الهدف نمذجة مدخلات Backend ومخرجاته بدقة، وفهم قواعد JavaScript التي تنفذ كود TypeScript، لا الانتقال إلى لغة تطوير مختلفة.

## 01. Bindings, initialization & execution

الـ Binding علاقة بين اسم وقيمة في Lexical Environment. الإعلان (Declaration) ينشئ اسمًا، والتهيئة (Initialization) تمنحه قيمة أولية، والإسناد (Assignment) يغير القيمة المرتبطة إن كان مسموحًا. لا تعني `const` عدم قابلية الكائن للتعديل.

| Keyword | Scope | Initialization | Reassignment |
| --- | --- | --- | --- |
| `var` | Function أو Global | `undefined` قبل سطر الإعلان | نعم |
| `let` | Block | عند تنفيذ الإعلان؛ TDZ قبله | نعم |
| `const` | Block | عند الإعلان بقيمة | لا |

الـ Hoisting وصف لسلوك إنشاء الـ Bindings قبل تنفيذ بعض التعليمات، وليس نقلًا حرفيًا لسطر الكود. Function declaration عادة متاحة قبل موضعها؛ Function expression تتبع قواعد المتغير. الوصول إلى `let` أو `const` قبل Initialization يسبب `ReferenceError` بسبب Temporal Dead Zone. في ESM لا يصبح كل متغير Top-level خاصية على Global Object.

```typescript
const course = { title: "Backend", active: true };
course.active = false; // تعديل الخاصية لا تغيير الـ binding
let count = 0;
count += 1;
function label(name: string): string { return `Course: ${name}`; }
console.log(label(course.title), count); // Course: Backend 1
```

استخدم `const` افتراضيًا و`let` عند تغير القيمة، و`var` لفهم Legacy code فقط. الاسم حساس لحالة الأحرف؛ اختر أسماء تعبّر عن المسؤولية، مثل `totalPrice` للدالة أو القيمة المناسبة، `isActive` للقيمة المنطقية، و`CourseService` للـ Class. الكلمات المحجوزة لا تصلح لكل أسماء الـ Bindings.

التعليقات `//` و`/* ... */` توضح القرار والقيد، لا تعيد وصف السطر. `console.log` وسيلة ملاحظة وليست نتيجة الاختبار الوحيدة. Template Literal يدعم interpolation عبر `${expression}` والأسطر المتعددة. يجري تقييم المعاملات من اليسار لليمين وفق بنية التعبير والأسبقية، مع Short-circuit للعمليات المنطقية؛ لا تفترض أن ترتيب تنفيذ callbacks هو ترتيب ظهور أسطرها.

## 02. Modeling states, IDs and contracts

| Construct | Purpose | Runtime |
| --- | --- | --- |
| Union | قيمة من نوع واحد من عدة أنواع | النوع يُمحى |
| Literal union | مجموعة قيم محددة | النوع يُمحى |
| Intersection | اشتراط التوافق مع عدة أنواع | النوع يُمحى |
| Interface / type alias | تسمية شكل أو عقد | يُمحى |
| Regular enum | قيم مسماة يمكن الوصول إليها | قد يصدر object في JS |
| Tuple | ترتيب وطول معروفان في Type System | Array أثناء التشغيل |
| `unknown` | قيمة تحتاج تحققًا | لا يضيف فحصًا تلقائيًا |

```typescript
export type CourseId = string;
export type CourseStatus = "draft" | "published" | "archived";
export interface Course {
  readonly id: CourseId;
  title: string;
  status: CourseStatus;
  instructor?: string;
}
export type AuditedCourse = Course & { createdAt: string };
export type Coordinates = readonly [number, number];
export enum Direction { Up, Down, Left, Right }
export enum Theme { Dark = "dark", Light = "light" }
const direction: Direction = Direction.Down; // 1
const theme: Theme = Theme.Dark;
```

الـ Interface يمكن أن تمتد من Interface أخرى، وتدعم Declaration Merging في حالات محددة. الـ Type Alias يمثل Union وIntersection وأنواعًا أخرى لا يمكن تمثيلها مباشرةً بواجهة واحدة. لا يعني الاسم المستعار `CourseId = string` منع تمرير أي نص آخر؛ هو Alias لا Nominal Type جديد.

```typescript
interface Teacher extends Course { subject: string }
const teacher: Teacher = { id: "c1", title: "TS", status: "draft", subject: "Programming" };
const point: Coordinates = [31.9, 35.2];
console.log(teacher.subject, point[0]);
```

:::note[Tuple & Enum]
الـ Tuple ليست Array مجمدة أثناء التنفيذ. النوع `readonly` يمنع التعديل عبر تلك الواجهة وقت الفحص. اختر Literal union للحالات القادمة من API ما لم تحتج Enum runtime object. Regular enum لا يناسب تشغيل TypeScript بطريقة Type Stripping المحضة دون التحويل اللازم.
:::

## 03. Utility types, generics and validation

| Utility | الاستخدام |
| --- | --- |
| `Pick<T, K>` | اختيار خصائص معينة |
| `Omit<T, K>` | استبعاد خصائص |
| `Partial<T>` | جعل كل الخصائص اختيارية |
| `Required<T>` | جعل الخصائص مطلوبة |
| `Readonly<T>` | منع الإسناد إلى الخصائص ساكنًا |
| `Record<K, V>` | نمذجة مفاتيح وقيم |
| `ReturnType<F>` / `Parameters<F>` | اشتقاق الأنواع من دالة |
| `Awaited<T>` | اشتقاق نوع نتيجة Promise |

```typescript
interface User { readonly id: string; name: string; email: string; passwordHash: string }
type PublicUser = Pick<User, "id" | "name">;
type CreateUser = Omit<User, "id">;
type UpdateUser = Partial<Pick<User, "name" | "email">>;
type Counts = Record<"draft" | "published", number>;
function toPublic(user: User): PublicUser {
  return { id: user.id, name: user.name };
}
```

`Omit` لا يحذف بيانات وقت التشغيل؛ يجب بناء الـ DTO المطلوب كما في `toPublic`. لا ترجع كائن المستخدم الذي يحمل passwordHash لمجرد إسناده إلى نوع أضيق. هذه مفاضلة أمنية جوهرية في Backend.

```typescript
interface ApiResult<T> { data: T; requestId: string }
function wrap<T>(data: T): ApiResult<T> {
  return { data, requestId: "lab-1" };
}
function first<T>(items: readonly T[]): T | undefined { return items[0]; }
function getField<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }
const result = wrap({ id: 1, title: "Node" });
console.log(getField(result.data, "title"));
```

Generic type parameter يحافظ على العلاقة بين Input وOutput، بخلاف `any` التي تعطل جانبًا من الفحص. Constraints تحدد ما يسمح باستعماله داخل الدالة. `static` في Class generic لا يستطيع استعمال type parameter الخاص بالـ Instance مباشرة، لأن هناك Class واحدة وقت التشغيل. قد يكون لدالة static generic خاص بها.

```typescript
class Store<T> {
  constructor(private value: T) {}
  get current(): T { return this.value; }
  set current(next: T) { this.value = next; }
  static of<U>(value: U): Store<U> { return new Store(value); }
}
const store = Store.of(10);
store.current = 12;
```

الـ Type Guard يتحقق من الواقع ويفيد TypeScript في Narrowing. لا تستخدم `as User` لإخفاء عدم توافق مدخلات الشبكة. النوع `never` مفيد في Exhaustiveness checks، و`void` يعني عدم استعمال قيمة الإرجاع لا أن Runtime لا يعيد شيئًا بالضرورة.

```typescript
type Result<T> = { ok: true; value: T } | { ok: false; reason: string };
function parseCount(input: unknown): Result<number> {
  return typeof input === "number" && Number.isInteger(input) && input >= 0
    ? { ok: true, value: input }
    : { ok: false, reason: "Expected a non-negative integer" };
}
const parsed = parseCount(7);
if (parsed.ok) console.log(parsed.value);
else console.error(parsed.reason);
```

## 04. Dates, factory functions and async contracts

`Date` يخزن لحظة ممثلة بعدد milliseconds منذ Unix epoch (أو NaN في حالة Invalid Date). عرض التوقيت المحلي يختلف عن UTC. استخدام `new Date(year, monthIndex, day)` يبدأ ترقيم الشهر من الصفر؛ أما ISO string مع `Z` فيحدد UTC. احفظ زمن الأحداث كـ ISO timestamp أو نوع مناسب في قاعدة البيانات، لا كنص تاريخ محلي غامض.

```typescript
const timestamp = new Date("2026-01-02T12:00:00.000Z");
console.log(timestamp.getUTCFullYear()); // 2026
console.log(timestamp.getUTCMonth()); // 0
console.log(timestamp.toISOString()); // 2026-01-02T12:00:00.000Z
const invalid = new Date("invalid");
console.log(Number.isNaN(invalid.getTime())); // true
```

Factory Function تنشئ object دون `new`، ويمكن أن تخفي state في Closure. مثال يولد sequence محلية للتجربة، وليس معرفًا فريدًا عبر Processes:

```typescript
function createCounter(start = 0) {
  let count = start;
  return { next: (): number => ++count, current: (): number => count };
}
const a = createCounter();
const b = createCounter(10);
console.log(a.next(), b.next()); // 1 11
```

Callback contract يصف المعاملات وقيمة الإرجاع. Node-style callback عادة يستقبل الخطأ أولًا. استخدم `@types/node` ليعرف TypeScript أنواع APIs الخاصة بـ Node، وليس لتحويلها إلى APIs متاحة في Browser.

```typescript
import { readFile } from "node:fs";
readFile("data.txt", "utf8", (error: NodeJS.ErrnoException | null, content: string) => {
  if (error) { console.error(error.code); return; }
  console.log(content);
});
```

## 05. Engineering check

- اشرح الفرق بين `const` و`readonly` و`Object.freeze`، وبين `as` وRuntime validation.
- صمم `CreateCourse` و`UpdateCourse` و`PublicCourse` دون تكرار تعريف الحقول.
- اشرح لماذا قد يفشل `new Date(input).toISOString()`، وكيف تفحص `getTime()`.
- نفذ Generic function تعيد عنصرًا من قائمة أو `undefined` ثم راجع Narrowing في المستدعي.

## References

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
