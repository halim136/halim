---
description: يبدأ حلقة جديدة من خطة الموسم
argument-hint: "<رقم الحلقة>"
---

ابدأ الحلقة رقم `$ARGUMENTS`.

1. اقرأ `state/studio.json`. إذا لم تكن `gate3_pilot` بحالة `approved` فتوقف واذكر البوابة الناقصة.
2. حوّل الرقم إلى صيغة `epXX`. إذا وُجد `state/epXX.json` فلا تستبدله، واقترح `/continue-episode`.
3. أنشئ `episodes/epXX/`، وانسخ `state/_template.json` إلى `state/epXX.json`، واملأ العنوان والهدف من `bible/season.md`.
4. نفّذ: `education-researcher`، ثم `fact-checker`، ثم `story-writer`، ثم `diacritizer`، ثم `script-editor`، ثم `fact-checker`. حدّث الحالة بعد كل مرحلة.
5. توقف عند البوابة 4 واعرض السيناريو باختصار، ومعه `tashkeel-review.md` ليراجع المستخدم التشكيل قبل توليد أي صوت.
