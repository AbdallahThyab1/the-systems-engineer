---
title: "Integrated Backend Engineering Lab"
sidebar_label: "Integrated Backend Engineering Lab"
sidebar_position: 18
description: "Integrated Backend Engineering Lab"
---

**SPRINT 02 / ENGINEERING LAB**

هذا مختبر تكاملي مضاف لربط المواد المصدرية، وليس مشروعًا آخر مطلوبًا لتركيب قسم التوثيق. الهدف فهم مسار HTTP request حتى البيانات وRuntime validation، بالاعتماد على Node.js وTypeScript فقط، دون Framework أو قاعدة بيانات في هذا المختبر.

![Request to response flow](./assets/backend-lab-flow.png)

## 01. Requirements & acceptance criteria

نبني Local Course Catalog يمتلك `GET /courses` لقراءة القائمة و`POST /courses` لإنشاء عنصر، مع تخزين In-memory. لا يدعي هذا المختبر تقديم Authentication أو Database persistence أو Production readiness.

| Requirement | Acceptance criterion |
| --- | --- |
| List courses | GET يعيد 200 وJSON array |
| Create course | POST مع title صالح يعيد 201 وUUID |
| Invalid request | JSON غير صالح أو title غير صالح يعيد 400 |
| Request limit | Body أكبر من 16 KiB يعيد 413 إذا أمكن إرسال الاستجابة |
| Unknown route | 404 |
| Unexpected failure | 500 دون تسريب stack trace |

## 02. Setup — separate sandbox only

لا تنفذ هذه الأوامر داخل `the-systems-engineer`. عند التطبيق العملي لاحقًا، افتح مجلد تجريبي مستقل:

```bash
mkdir backend-catalog-lab
cd backend-catalog-lab
npm init -y
npm install -D typescript @types/node
npm pkg set type=module
npm pkg set scripts.build="tsc -p tsconfig.json"
npm pkg set scripts.typecheck="tsc --noEmit"
npm pkg set scripts.start="node dist/server.js"
mkdir src
```

أنشئ `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "rootDir": "src",
    "outDir": "dist",
    "noEmitOnError": true,
    "types": ["node"],
    "sourceMap": true
  },
  "include": ["src/**/*.ts"]
}
```

## 03. Implementation

**src/server.ts**

```typescript
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";

interface Course { id: string; title: string }
const courses: Course[] = [{ id: "c-001", title: "Networking" }];
const MAX_BODY = 16 * 1024;
class HttpError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}
function send(res: ServerResponse, status: number, value: unknown): void {
  const body = JSON.stringify(value);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body);
}
function parseTitle(value: unknown): string {
  if (typeof value !== "object" || value === null || !("title" in value) || typeof value.title !== "string") {
    throw new HttpError(400, "title must be a string");
  }
  const title = value.title.trim();
  if (!title || title.length > 120) throw new HttpError(400, "title must contain 1–120 characters");
  return title;
}
function readJson(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let size = 0;
    let rejected = false;
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => {
      if (rejected) return;
      size += chunk.length;
      if (size > MAX_BODY) {
        rejected = true;
        chunks.length = 0;
        reject(new HttpError(413, "Request body too large"));
      } else chunks.push(chunk);
    });
    req.on("end", () => {
      if (rejected) return;
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown); }
      catch { reject(new HttpError(400, "Invalid JSON")); }
    });
    req.on("error", reject);
    req.on("aborted", () => reject(new Error("Request aborted")));
  });
}
async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  if (path === "/courses" && req.method === "GET") {
    send(res, 200, courses); return;
  }
  if (path === "/courses" && req.method === "POST") {
    const mediaType = req.headers["content-type"]?.split(";")[0].trim().toLowerCase();
    if (mediaType !== "application/json") throw new HttpError(415, "Expected application/json");
    const title = parseTitle(await readJson(req));
    const course: Course = { id: randomUUID(), title };
    courses.push(course);
    send(res, 201, course); return;
  }
  if (path === "/courses") {
    res.setHeader("Allow", "GET, POST");
    send(res, 405, { error: "Method not allowed" }); return;
  }
  send(res, 404, { error: "Not found" });
}
const server = createServer((req, res) => {
  void handle(req, res).catch(error => {
    if (res.destroyed || res.headersSent) { res.destroy(); return; }
    if (error instanceof HttpError) {
      if (error.status === 413) res.setHeader("Connection", "close");
      send(res, error.status, { error: error.message });
    } else {
      console.error(error);
      send(res, 500, { error: "Internal server error" });
    }
  });
});
server.requestTimeout = 15_000;
server.listen(3001, "127.0.0.1", () => console.log("http://127.0.0.1:3001"));
process.on("SIGINT", () => server.close());
```

الـ HTTP handler يعمل عند وصول الطلب. Node يستقبل bytes من socket، و`readJson` يجمع body ضمن حد معلوم، ثم `JSON.parse` ينتج قيمة `unknown` تخضع لـ `parseTitle`. الـ Business Logic يضيف العنصر ثم `send` يحول البيانات إلى نص JSON. أخطاء العميل متوقعة؛ الخطأ الداخلي يسجل على server فقط. اختيار `127.0.0.1` يجعل المختبر محليًا، وليس نشرًا عامًا.

## 04. Verification

```bash
npm run typecheck
npm run build
npm start
```

في نافذة CMD ثانية (Windows):

```bat
curl.exe -i http://127.0.0.1:3001/courses
curl.exe -i -X POST http://127.0.0.1:3001/courses -H "Content-Type: application/json" -d "{\"title\":\"TypeScript\"}"
curl.exe -i -X POST http://127.0.0.1:3001/courses -H "Content-Type: application/json" -d "{\"title\":42}"
curl.exe -i http://127.0.0.1:3001/missing
```

Expected status: 200، 201، 400، 404. لا تفترض قيمة UUID بعينها. في Bash يمكن استخدام single quotes حول JSON body. للتجربة عبر TypeScript، أنشئ `src/client.ts`:

```typescript
async function main(): Promise<void> {
  const response = await fetch("http://127.0.0.1:3001/courses");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("Expected array");
  console.log(data);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
```

```bash
npm run build
node dist/client.js
```

## 05. Engineering review

- أين يحدث Static Type Checking، وأين يحدث Runtime Validation؟ لماذا لا نكتب `JSON.parse(body) as Course` ونكتفي بذلك؟
- كيف يستقبل Node طلبات متزامنة مع أن JavaScript تعمل غالبًا على Event Loop واحد لكل isolate؟
- ما الفرق بين `400` و`415` و`413` و`500`؟
- ماذا يحدث للـ In-memory records بعد إعادة التشغيل؟ كيف ننقل storage خلف عقد Repository في مرحلة Database Engineering؟
- ماذا يتغير إذا كان العميل Browser على Origin مختلف؟ لماذا CORS لا يعوض Authentication؟

الخطوة المستقبلية بعد هذا المختبر هي دراسة Express/NestJS واختيار Database، وValidation library، وTesting، وAuthentication. ليست هذه إضافات مطلوبة لتثبيت الوثائق، ولا يدّعي المختبر إكمالها.

## References

- [Node.js HTTP](https://nodejs.org/api/http.html)
- [HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)
- [TypeScript narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
