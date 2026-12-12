---
title: "Buffers, Encoding & Streams"
sidebar_label: "Buffers, Encoding & Streams"
sidebar_position: 15
description: "Buffers, Encoding & Streams"
---

**SPRINT 02 / I/O ENGINEERING**

المصدر: الموضوع 25 من تفريغ الدفتر. الهدف فهم Binary data وتحويلها إلى نص أو تمريرها بكفاءة دون استهلاك غير محدود للذاكرة.

## 01. Buffer and encoding

الـ Byte يضم 8 bits. الـ `Buffer` نوع Node مبني على `Uint8Array` يمثل سلسلة Bytes. الـ Encoding يحدد كيفية تمثيل النص كبايتات واسترجاعه. UTF-8 ترميز Unicode متغير الطول؛ عدد Characters لا يساوي عدد Bytes. Hex وBase64 تمثيلات للبايتات، وليسا تشفيرًا أمنيًا.

```typescript
import { Buffer } from "node:buffer";
const text = "Hello مرحبا";
const bytes = Buffer.from(text, "utf8");
console.log(bytes.length, text.length);
console.log(bytes.toString("hex"));
console.log(bytes.toString("utf8")); // Hello مرحبا
const fromArray = Buffer.from([72, 105]);
console.log(fromArray.toString("utf8")); // Hi
```

`Buffer.alloc(n)` ينشئ مساحة مهيأة بالصفر، و`allocUnsafe(n)` قد يحتوي بيانات سابقة؛ لا تستخدمه دون ملء كل bytes قبل كشفها. `Buffer.subarray` و`slice` على Buffer قد تشارك نفس الذاكرة، بعكس نسخ Buffer صريح مثل `Buffer.from(existingBuffer)`.

## 02. Streaming and backpressure

![I/O pipeline](./assets/stream-pipeline.png)

Stream آلية لمعالجة Data على شكل Chunks تدريجية. عند قراءة ملف 6 GB دفعة واحدة قد تتجاوز حدود RAM أو Buffer؛ القراءة المتدرجة تحد من مقدار البيانات الموجودة في الذاكرة في اللحظة الواحدة. لا تعني Streams استهلاكًا ثابتًا إذا تراكمت البيانات دون Backpressure.

| Type | Role | Example |
| --- | --- | --- |
| Readable | مصدر | `createReadStream` |
| Writable | وجهة | `createWriteStream` |
| Duplex | قراءة وكتابة مستقلة | TCP socket |
| Transform | يحول data عند المرور | gzip |

`highWaterMark` threshold للتخزين المؤقت وليس حدًا صلبًا للذاكرة. `write()` يعيد `false` عندما يجب الانتظار؛ `drain` إشارة للاستئناف. `pipe` ينسق التدفق، أما `pipeline` فيوفر إدارة أفضل للأخطاء والإغلاق عبر المراحل.

## 03. Read and write data safely

```typescript
import { createReadStream } from "node:fs";
// encoding يجعل Node يتعامل مع الحدود بين UTF-8 chunks.
const input = createReadStream("data.txt", { encoding: "utf8" });
for await (const chunk of input) {
  console.log(chunk); // ليس مضمونًا أن يكون كل chunk سطرًا كاملًا
}
```

عند ترك encoding غير محدد، تكون Chunks غالبًا Buffer. لا تحول كل chunk بـ `toString` مستقلًا إذا كان النص متعدد البايتات وقد ينقسم بين Chunks؛ استخدم stream encoding أو `StringDecoder`. أحداث `data`, `end`, `error` تمثل وصول البيانات وانتهاء المصدر والفشل. لا تخلط listeners متعددة تستهلك stream نفسها بدون قصد.

```typescript
import { createWriteStream } from "node:fs";
import { once } from "node:events";
import { finished } from "node:stream/promises";
const writer = createWriteStream("output.txt", { flags: "wx" });
const completion = finished(writer);
// تعامل مع رفض completion أثناء الكتابة أيضًا، ثم انتظر النتيجة النهائية.
completion.catch(() => {});
try {
  for (const line of ["first\n", "second\n"]) {
    if (!writer.write(line, "utf8")) await once(writer, "drain");
  }
  writer.end();
  await completion;
} catch (error) {
  writer.destroy();
  throw error;
}
```

`end()` يعني لا مزيد من المدخلات؛ لا يعني بالضرورة أن البيانات أصبحت durable على التخزين. `finish` يدل على إنهاء الكتابة إلى النظام الأساسي.

## 04. Practical pipeline

```typescript
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";
await pipeline(
  createReadStream("data.txt"),
  createGzip(),
  createWriteStream("data.txt.gz", { flags: "wx" }),
);
console.log("Compression complete");
```

لمختبر النسخ البسيط احذف مرحلة `createGzip()` واستعمل اسم هدف مختلفًا. `fs` يوفر stream factories، و`fs/promises` يوفر Promise APIs لعمليات الملفات؛ لا تخلطهما مع `node:stream/promises` الذي يوفر `pipeline` و`finished`.

## 05. Engineering perspective

- استخدم readFile عندما يكون الحجم صغيرًا ومعلومًا؛ Stream عند حجم كبير أو اتصال طويل.
- Chunks ليست حدود رسائل بروتوكول؛ قد تحمل جزءًا من رسالة أو أكثر، ويجب تطبيق Framing أو parser.
- راقب Error handling وResource cleanup وBackpressure. لا ترسل stream إلى عميل أبطأ دون تنسيق التدفق.
- اشرح الفرق بين Memory buffer وEncoding وCompression وEncryption، ثم قارن `readFile` و`pipeline` على ملف تجريبي.

## References

- [Buffer](https://nodejs.org/api/buffer.html)
- [Streams](https://nodejs.org/api/stream.html)
- [Backpressuring in Streams](https://nodejs.org/learn/modules/backpressuring-in-streams)
