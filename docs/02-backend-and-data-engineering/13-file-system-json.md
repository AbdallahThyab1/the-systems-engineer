---
title: "File System, Paths & JSON"
sidebar_label: "File System, Paths & JSON"
sidebar_position: 14
description: "File System, Paths & JSON"
---

**SPRINT 02 / DATA FOUNDATIONS**

المصدر: الموضوع 24 من تفريغ الدفتر. ندرس البيانات المحلية والتعامل مع نظام الملفات باستخدام TypeScript قبل الانتقال إلى Database persistence.

## 01. How file I/O works

الـ `node:fs` واجهة Node لطلبات الملفات من Operating System. مسار الملف String يحدد موقعه؛ المحتوى Bytes يحتاج Encoding عندما يمثل نصًا. `readFile` يجمع المحتوى في الذاكرة، بينما Stream يقرأه تدريجيًا. الـ Async API يسمح للـ Event Loop بمتابعة مهام أخرى حتى اكتمال I/O، لكنه لا يجعل الوصول إلى Disk مجانيًا أو فوريًا. عمليات File System غير المتزامنة تستخدم عادةً libuv Thread Pool.

| API | Behavior | Recommendation |
| --- | --- | --- |
| `readFileSync` / `writeFileSync` | Blocking | CLI صغير أو initialization محسوب |
| `readFile` / `writeFile` | Callback | قراءة Legacy APIs أو عند الحاجة |
| `node:fs/promises` | Promise | التطبيق الجديد بأسلوب async/await |
| `createReadStream` | Chunks | ملفات كبيرة أو معالجة مستمرة |

## 02. Working directory and paths

المسار النسبي يتحدد عادةً حسب `process.cwd()` وليس موقع ملف الكود. استخدم `node:path` لحل المسارات دون افتراض فاصل Windows أو Linux. لا تسمح للعميل بتحديد مسار مطلق أو الخروج من مجلد البيانات دون تحقق.

```typescript
import { resolve, join, basename, extname, dirname } from "node:path";
const directory = resolve(process.cwd(), "lab-data");
const target = join(directory, "courses.json");
console.log(basename(target), extname(target), dirname(target));
```

`path.join` يجمع المسارات ويطبعها Normalize؛ `resolve` يعطي absolute path. عند التعامل مع untrusted path، تحقق من حدود المجلد وSymlinks وصلاحيات الوصول؛ `normalize` وحده لا يمنع Path Traversal. لا تستعمل `existsSync` ثم عملية الكتابة باعتبار ذلك ضمانًا؛ يمكن أن يتغير الملف بين الفحص والتنفيذ (TOCTOU).

## 03. File operations — TypeScript examples

**src/file-lab.ts** (شغله داخل مشروع مختبر مستقل، لا داخل docs):

```typescript
import { mkdtemp, writeFile, readFile, appendFile, rename, mkdir, copyFile, unlink, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = await mkdtemp(join(tmpdir(), "backend-lab-"));
try {
  const file = join(dir, "data.txt");
  await writeFile(file, "Node.js TypeScript\n", { encoding: "utf8", flag: "wx" });
  await appendFile(file, "Backend Engineering\n", "utf8");
  const content = await readFile(file, "utf8");
  const words = content.split(/\r?\n/).flatMap(line => line.trim().split(/\s+/).filter(Boolean));
  console.log(words.length); // 4
  const copies = join(dir, "copies");
  await mkdir(copies, { recursive: true });
  await copyFile(file, join(copies, "copy.txt"));
  await rename(file, join(dir, "renamed.txt"));
  await unlink(join(copies, "copy.txt"));
  console.log(await readdir(dir));
} finally {
  await rm(dir, { recursive: true, force: true });
}
```

| Method | Notes |
| --- | --- |
| `writeFile` | ينشئ أو يستبدل؛ `flag: "wx"` يفشل إذا وجد الملف |
| `appendFile` | يضيف في النهاية، ينشئ إن لم يوجد حسب flags |
| `mkdir` | ينشئ directory، `recursive` ينشئ الآباء |
| `rename` | تغيير اسم أو نقل؛ قد يفشل بين filesystems |
| `copyFile` | ينسخ، وقد يستبدل الهدف افتراضيًا |
| `unlink` | إزالة ملف أو symlink، لا مجلد عادي |
| `rm` | إزالة؛ `recursive` يحتاج حذرًا شديدًا |
| `readFile(path)` | يعيد Buffer إن لم تحدد encoding |

```typescript
import { readFile, readFileSync, writeFile, appendFile } from "node:fs";
// الأمثلة منفصلة: data.txt يجب أن يكون موجودًا قبل القراءة.
readFile("data.txt", "utf8", (error, text) => {
  if (error) { console.error(error.code); return; }
  console.log(text);
});
// البديل المتزامن: لا تستخدمه داخل HTTP request handler لمجرد سهولة الكود.
// console.log(readFileSync("data.txt", "utf8"));
// writeFile و appendFile يستقبلان Error-first callback كذلك.
```

## 04. JSON serialization and runtime validation

JSON تنسيق نصي مستقل عن اللغة. المفاتيح Strings بين double quotes. القيم تشمل object وarray وstring وnumber وboolean وnull؛ الجذر يمكن أن يكون قيمة لا object فقط. لا يدعم functions أو `undefined` أو comments. `JSON.stringify` يحول قيمة إلى نص، و`JSON.parse` يحلل النص. BigInt غير مدعوم مباشرةً، circular references تؤدي إلى خطأ، وDate تتحول عادةً إلى ISO string. JSON ليست قاعدة بيانات ولا تضمن Schema.

```typescript
interface Course { id: string; title: string }
function isCourse(value: unknown): value is Course {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "title" in value && typeof value.title === "string";
}
function decodeCourses(text: string): Course[] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data) || !data.every(isCourse)) throw new Error("Invalid course list");
  return data;
}
const courses = decodeCourses('[{"id":"1","title":"Networking"}]');
console.log(JSON.stringify(courses, null, 2));
```

عند حفظ كائنات صغيرة في ملف، اكتبه إلى temporary file في نفس directory ثم rename عند الحاجة إلى تقليل احتمال قراءة ملف ناقص. هذه ليست Transaction متعددة العمليات ولا تضمن Durability في كل filesystem. لا تستخدم JSON file للكتابات المتزامنة متعددة العمليات دون تصميم locking أو قاعدة بيانات.

## 05. Diagnosis and engineering judgment

| Code | Meaning / response |
| --- | --- |
| `ENOENT` | ملف/مجلد غير موجود؛ تحقق من path وcwd |
| `EACCES` / `EPERM` | صلاحية أو قيد نظام؛ لا تمنح administrator بلا سبب |
| `EEXIST` | تعارض اسم؛ اختر flag مقصودًا |
| `ENOSPC` | مساحة غير كافية؛ لا تتجاهل الخطأ |
| `SyntaxError` عند JSON.parse | نص JSON غير صالح |

افصل أخطاء File I/O عن أخطاء Domain Validation. نفذ `await` لكل عملية تعتمد على نتيجة سابقة، ولا تشغّل `writeFile` عدة مرات على الملف نفسه بلا تنسيق.

## References

- [Node.js File System](https://nodejs.org/api/fs.html)
- [Node.js Path](https://nodejs.org/api/path.html)
- [JSON standard RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)
