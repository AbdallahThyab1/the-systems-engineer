---
title: "CLI Engineering & Developer Tooling"
sidebar_label: "CLI Engineering & Developer Tooling"
sidebar_position: 16
description: "CLI Engineering & Developer Tooling"
---

**SPRINT 02 / DEVELOPER TOOLING**

المصدر: الموضوع 27 من التفريغ، مع إعادة بناء مثال Commander/Inquirer غير المكتمل في الملاحظات باستخدام TypeScript. لا يحتاج موقع Docusaurus إلى هذه المكتبات؛ نثبتها داخل مشروع مختبر مستقل فقط.

## 01. Terminal, shell, process and CLI

Terminal واجهة تعرض المدخلات والمخرجات، Shell مثل CMD أو PowerShell أو Bash يفسر الأمر، وCLI برنامج يتلقى Arguments وOptions. نظام التشغيل ينشئ Process ويجهز البيئة وقنوات I/O. يمكن تشغيل CLI من سكربت أو CI دون واجهة تفاعلية.

| API | Role |
| --- | --- |
| `process.argv` | أول عنصر executable، الثاني script، ثم Arguments |
| `process.cwd()` | working directory |
| `process.env` | متغيرات بيئة؛ القيم strings أو undefined |
| `process.stdin` | Readable input |
| `process.stdout` | Writable output |
| `process.stderr` | diagnostics/error output |
| `process.exitCode` | كود الخروج عند الإنهاء الطبيعي |

```typescript
import process from "node:process";
const [command, ...args] = process.argv.slice(2);
if (command !== "hello" || args.length !== 1) {
  console.error("Usage: node dist/cli.js hello <name>");
  process.exitCode = 1;
} else {
  console.log(`Hello ${args[0]}`);
}
```

`console.log` يستخدم عادة stdout؛ `console.error` stderr. قيمة 0 تعني النجاح عادة، وغير الصفر خطأ. `process.exit()` قد يوقف الكتابات غير المكتملة؛ فضّل `exitCode` وإنهاء العمل طبيعيًا.

## 02. Setup and CLI dependencies

داخل مشروع TypeScript مختبر مستقل بالإعدادات الموضحة في [Project Setup](./09-typescript-project-setup.md):

```bash
npm install commander @inquirer/prompts
```

المصدر استخدم الحزمة `inquirer` و`inquirer.prompt([...])`. نعتمد هنا واجهة prompts الحديثة `@inquirer/prompts` التي تقدم دوال مثل `input` و`confirm` كبديل مباشر؛ تثبيت إحدى الواجهتين لا يجعل الأخرى متاحة تلقائيًا. لا تستبدل إصدارًا في مشروع قديم دون قراءة Migration Guide.

Commander يعالج parsing وhelp وcommands وoptions، بينما Inquirer يوفر interactive input عند الحاجة. لا تجبر CI على انتظار prompt. استخدم option للمدخلات غير التفاعلية.

## 03. Commands, arguments and options

```typescript
import { Command, InvalidArgumentError } from "commander";
const program = new Command();
program.name("course-cli").description("Course management CLI").version("1.0.0");
program.command("hello")
  .argument("<name>", "required name")
  .argument("[major]", "optional major")
  .option("--admin", "admin flag")
  .option("--age <number>", "age", (raw: string) => {
    const age = Number(raw);
    if (!Number.isInteger(age) || age < 0) throw new InvalidArgumentError("Invalid age");
    return age;
  })
  .action((name: string, major: string | undefined, options: { admin?: boolean; age?: number }) => {
    console.log({ name, major, ...options });
  });
await program.parseAsync(process.argv);
```

```bash
npm run build
node dist/cli.js --help
node dist/cli.js hello Ahmed CS --admin --age 20
```

`<name>` مطلوب، `[major]` اختياري. `--admin` علم منطقي، `--age <number>` يأخذ نصًا ثم Parser يحوله. استخدام `parseAsync` يسمح بانتظار actions غير المتزامنة. `program.name` و`description` و`version` تغذي help. في Commander يمكن قراءة الخيارات عبر `.opts()`؛ ترتيب معاملات action يعتمد تعريف command.

## 04. Integrated course CLI — persistence demo

**src/cli.ts** (بديل مستقل للمثال السابق):

```typescript
import { Command } from "commander";
import { input } from "@inquirer/prompts";
import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
interface Course { id: string; title: string }
const file = resolve("courses.json");
function isCourse(value: unknown): value is Course {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "title" in value && typeof value.title === "string";
}
async function load(): Promise<Course[]> {
  let text: string;
  try { text = await readFile(file, "utf8"); }
  catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data) || !data.every(isCourse)) throw new Error("Invalid data file");
  return data;
}
const program = new Command().name("course-cli").version("1.0.0");
program.command("add")
  .option("-t, --title <title>", "course title")
  .action(async (options: { title?: string }) => {
    if (options.title === undefined && !process.stdin.isTTY) throw new Error("--title is required in non-interactive mode");
    const title = (options.title ?? await input({ message: "Course title" })).trim();
    if (!title) throw new Error("Title is required");
    const courses = await load();
    const course: Course = { id: randomUUID(), title };
    courses.push(course);
    await writeFile(file, JSON.stringify(courses, null, 2), "utf8");
    console.log(course);
  });
program.command("list").action(async () => { console.log(await load()); });
try { await program.parseAsync(process.argv); }
catch (error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; }
```

```bash
npm run build
node dist/cli.js add --title "Networking"
node dist/cli.js list
```

النتيجة المتوقعة: ملف `courses.json` يتضمن record بالعنوان وUUID جديد. استدعاء `add` دون title في Terminal تفاعلي يفتح Prompt. لا يستبدل ملفًا غير صالح بـ Array فارغة؛ فقط `ENOENT` يعني أنه لم ينشأ بعد. النموذج مخصص لمستخدم واحد وعملية كتابة واحدة؛ Concurrent writers قد تفقد تحديثات. لا تستخدمه كقاعدة بيانات إنتاجية.

## 05. Package scripts and executables

في `package.json` اجعل `build` يستدعي `tsc` و`cli` يستدعي `node dist/cli.js`. الأمر `npm run cli -- add --title Networking` يمرر ما بعد `--` إلى البرنامج. `bin` يعين executable name إلى الملف المصدّر، ويحتاج shebang مثل `#!/usr/bin/env node` عند التوزيع. `npm link` مناسب للاختبار المحلي، و`npm pack --dry-run` لفحص محتويات الحزمة قبل نشرها.

فصل parsing عن domain logic يجعل الاختبار أسهل. اعتمد `--help` وexit codes ورسائل أخطاء واضحة؛ ضع JSON على stdout والتشخيص على stderr إذا كان CLI يُستهلك بواسطة سكربت آخر. لا تدخل tokens أو passwords في arguments إن كانت ستظهر في process listings أو history.

## References

- [Commander](https://github.com/tj/commander.js)
- [Inquirer](https://github.com/SBoudrias/Inquirer.js)
- [Node.js Process](https://nodejs.org/api/process.html)
- [npm Scripts](https://docs.npmjs.com/cli/using-npm/scripts)
