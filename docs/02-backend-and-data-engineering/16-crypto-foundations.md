---
title: "Cryptography & Secure Data Foundations"
sidebar_label: "Cryptography & Secure Data Foundations"
sidebar_position: 17
description: "Cryptography & Secure Data Foundations"
---

**SPRINT 02 / SECURITY FOUNDATIONS**

المصدر: الموضوع 29 من التفريغ؛ يتضمن Hashing وEncryption وRandom IDs وDigital Signatures. أضيفت ممارسات أمان تطبيقية لتصحيح مثال SHA-256 لكلمة المرور في المادة.

## 01. Concepts and boundaries

| Concept | Purpose | Key? |
| --- | --- | --- |
| Hash | بصمة ثابتة الطول تقريبًا لكل algorithm؛ ليست قابلة للعكس مباشرةً | لا |
| HMAC | التحقق من سلامة وأصالة رسالة مع سر مشترك | نعم |
| Encryption | سرية البيانات وإمكانية فكها بالمفتاح | نعم |
| Digital signature | التحقق من المصدر والسلامة بالمفتاح العام | زوج مفاتيح |
| Password KDF | اشتقاق بصمة كلمة مرور بتكلفة محسوبة وSalt | Salt، وليس secret بالضرورة |
| CSPRNG | توليد bytes عشوائية آمنة تشفيريًا | لا |

Hash لا يمنع تخمين مدخلات ضعيفة. `SHA-256(password)` وحده غير مناسب لتخزين كلمات المرور لأنه سريع، حتى لو لم يكن قابلًا للعكس رياضيًا. استخدم KDF مثل Argon2id أو scrypt وفق إرشادات الأمان وسياسة النظام. لا تخلط Base64 بالتشفير.

## 02. Hash, HMAC and secure randomness

```typescript
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
const payload = "example message";
const digest = createHash("sha256").update(payload, "utf8").digest("hex");
const demoKey = randomBytes(32);
const mac = createHmac("sha256", demoKey).update(payload).digest("hex");
const id = randomUUID();
const token = randomBytes(32).toString("base64url");
console.log(digest.length, mac.length, id.length, token.length); // 64 64 36 43
```

`randomUUID` يولد UUID v4 عشوائيًا؛ مناسب للمعرّفات، ولا يمنح بحد ذاته صلاحية وصول. Token السرية تحتاج Entropy وإدارة صلاحيات ومدة حياة، ولا تطبعها في الإنتاج. HMAC يتطلب مقارنة آمنة للـ tags ومفتاحًا محفوظًا خارج source code.

## 03. Password storage — practical safe pattern

هذا مثال تعليمي لـ scrypt، وليس نظام مصادقة كاملًا. يوضح الـ Salt العشوائي واشتقاق المفتاح غير المتزامن والمقارنة ثابتة الزمن للـ buffers ذات الطول المتساوي. اختر التكلفة وفق Benchmark وOWASP في بيئتك، وأضف Rate limiting. لا تستخدم القيمة التجريبية كإعداد عالمي لكل التطبيقات.

```typescript
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
const keyLength = 64;
const options = { N: 32768, r: 8, p: 3, maxmem: 128 * 1024 * 1024 };
function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, key) => {
      if (error) reject(error); else resolve(key);
    });
  });
}
interface StoredPassword { version: 1; salt: string; hash: string }
async function hashPassword(password: string): Promise<StoredPassword> {
  const salt = randomBytes(16);
  const hash = await derive(password, salt);
  return { version: 1, salt: salt.toString("hex"), hash: hash.toString("hex") };
}
async function verify(password: string, stored: StoredPassword): Promise<boolean> {
  if (stored.version !== 1 || !/^[a-f0-9]{32}$/i.test(stored.salt) || !/^[a-f0-9]{128}$/i.test(stored.hash)) return false;
  const expected = Buffer.from(stored.hash, "hex");
  const actual = await derive(password, Buffer.from(stored.salt, "hex"));
  return timingSafeEqual(expected, actual);
}
const record = await hashPassword("example-passphrase-not-for-production");
console.log(await verify("example-passphrase-not-for-production", record)); // true
console.log(await verify("wrong", record)); // false
```

Salt ليس سرًا ويخزن مع Hash ونسخة الخوارزمية/Parameters. Async scrypt يستخدم Worker Pool؛ عدد المحاولات المتزامنة العالي قد يستنفد الموارد. `timingSafeEqual` لا يضمن أن كل الكود المحيط خال من Timing side channels. لا تخترع KDF بنفسك.

## 04. Encryption and signature lifecycle

Encryption الحديثة في التطبيقات تحتاج Authenticated Encryption مثل AES-GCM، وإدارة مفاتيح وNonces فريدة لكل مفتاح، والتحقق من Authentication Tag قبل استخدام plaintext. TLS يؤمن القناة، لكنه لا يغني عن Authorization أو حماية البيانات المخزنة. Digital signatures تسمح للمستلم بالتحقق باستخدام Public Key بينما Private Key يبقى سريًا. لا تتبادل دور التوقيع والتشفير.

```typescript
import { generateKeyPairSync, sign, verify } from "node:crypto";
const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const message = Buffer.from("course-record", "utf8");
const signature = sign(null, message, privateKey);
console.log(verify(null, message, publicKey, signature)); // true
console.log(verify(null, Buffer.from("altered"), publicKey, signature)); // false
```

المثال يولد مفاتيح مؤقتة لغرض التوضيح، ولا ينشرها ولا يخزنها. في الخدمات الحقيقية افصل Key management عن Business logic واستعمل مكتبات وبروتوكولات معتمدة.

## 05. Runtime and security decisions

ليست جميع عمليات Crypto غير المتزامنة أو تستخدم Thread Pool بنفس الطريقة. `createHash().update()` عمل متزامن؛ scrypt وpbkdf2 غير المتزامنين يستخدمان libuv worker pool. لا تضع عمليات مكلفة متزامنة في HTTP handler. راقب الموارد وDoS وRate limiting، واعتمد Secret rotation وHTTPS وإدارة صلاحيات مستقلة.

## References

- [Node.js Crypto](https://nodejs.org/api/crypto.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP Cryptographic Storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
