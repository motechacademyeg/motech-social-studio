# المساهمة · Contributing

شكرًا إنك بتبص على المشروع.

## البلاغات · Issues

- بلاغ: اكتب المقاس، والمتصفح، واللي توقعته واللي حصل. لو المشكلة في النص العربي، اكتب النص نفسه.
- اقتراح: اشرح حالة الاستخدام قبل الحل.

## Pull requests

1. اعمل fork وفرع باسم واضح.
2. المنطق النقي في `editor.js` (مقاسات، ألوان، تقسيم نص)، والرسم في `app.js`.
3. ضيف اختبار لكل سلوك جديد في `editor.test.js`.
4. شغّل `node --test` — لازم كل الاختبارات تنجح.
5. مفيش مكتبات خارجية ولا خطوة بناء.

---

- Bug reports: include the format, your browser, the exact Arabic text, what you expected and what happened.
- Keep pure logic in `editor.js` and drawing in `app.js`, add a test for every new behavior, run `node --test`. No external dependencies and no build step.
