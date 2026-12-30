# محرك الحلقات

المدخل `episodes/<ep>/script.json` و`shots.json`. المخططات الملزمة في `schema.ts`، وأي حقل غير معروف خطأ.

```
npm run timeline -- --episode <ep>     يقرأ audio/clean/<ep>/<line_id>.wav ويكتب timeline.json
npm run lipsync  -- --episode <ep>     يحتاج RHUBARB_PATH
npm run render   -- --episode <ep> [--scene 2] [--preview] [--browser <path>]
npm run mix      -- --episode <ep> [--preview]
npm run qa       -- --episode <ep> [--target 1200] [--tolerance 30]
npm run studio                          تركيبة لكل حلقة، وMotionTest لكل الحركات
```

مدة اللقطة = `leadFrames` (0) + الأصوات + `gapFrames` (5) بين الجمل + `padFrames` (10). لا تكتب مدة يدوياً. كل جملة في لقطة واحدة وبترتيب السيناريو. اللقطات مرتبة، ومشاهدها متصلة.

## اللقطة

```json
{
  "id": "ep01_s03_sh04", "scene": 3, "background": "radio_studio", "time": "day",
  "camera": {"from": "medium", "to": "close", "move": "push_in", "focus": "tala"},
  "characters": [
    {"id": "tala", "anchor": "tala_mic", "view": "three_quarter", "motion": "lean_in", "emotion": "surprised",
     "beats": [{"at": {"line": "ep01_s03_l012", "offset": 12}, "motion": "point", "params": {"aim": 20}}]},
    {"id": "futat", "anchor": "futat_desk", "attachments": [{"slot": "horn", "prop": "sock", "scale": 0.6}]}
  ],
  "props": ["papers"], "lines": ["ep01_s03_l012"], "sfx": [{"id": "boing", "at": 10, "gain": -4}], "music": "bed"
}
```

- `at` في كل مكان: رقم إطار من أول اللقطة، أو `{"line", "edge": "start"|"end", "offset"}`.
- **الموضع:** `anchor` من الخلفية، أو `x` بنسبة 0..1 من عرض العالم، مع `dx` بوحدات العالم (2880×1620). `plane`: `back` خلف الطاولة، و`front` أمامها.
- **الاتجاه:** `view` من `front`، `three_quarter`، `side`. الرسم ينظر إلى اليمين، و`flip: true` يعكسه.
- **`lookAt`:** `{x,y}` بين -1 و1، أو معرّف شخصية، أو anchor، أو `camera`، أو `auto` (الافتراضي: السامع ينظر إلى المتكلم).
- **`emotion`** إن غاب تبع جمل الشخصية نفسها.
- **`vest`:** `true` يُلبس سترة نجاة مقفلة. لازمة لكل شخصية في `lake_dock` وعلى العبّارة.
- **`asleep`:** `true` يغمض العينين حتى يُلغى.
- **`size`:** حجم الوهموش نسبةً إلى المرجع (0.1 إلى 8). تغييره في beat ينمو أو يتقلص في 16 إطاراً. الكاميرا الثابتة تؤطّر حجمه في نهاية القطع، فلا يخرج رأسه من الإطار حين يكبر.
- **`hold`:** غرض في الكف اليمنى، و`null` يُفرغها. **`attachments`:** `{slot: "horn"|"handR", prop, scale, tilt, upright}`. `horn` لفتات وحده. كف سلوان اليمنى للفنجان، فأخفه بـ `cup: false` قبل أن تمسك غيره.
- **`beats`:** تغيّر أي حقل من الحالة في لحظته. إن حمل موضعاً مشت الشخصية إليه (`motion`: `walk` أو `run` أو `jump`، ثم `then`).
- **`enter` / `exit`:** `{"side": "left"|"right"|نسبة, "motion": "walk"|"run"|"jump", "at", "frames"}`.
- **`props`:** اسم وحده يوضع عند anchor بالاسم نفسه أو `<id>_desk`، أو كائن فيه `x/anchor/dx/y/dy/plane/scale/flip/from/until`.
- **الانتقال:** `transition` من `cut`، `fade`، `dissolve`، و`transitionFrames`، و`fadeOut`.
- **`captionBreaks`:** `{"<line_id>": [[كلمة, إطار], ...]}` يقسم ترجمة الجملة إلى بطاقات. كل زوج يبدأ بطاقة جديدة من الكلمة ذات الرقم (العد من 0) عند الإطار المذكور محسوباً من أول الجملة، والقيم تتصاعد. استعمله كي لا تكشف الترجمة النكتة قبل نطقها.
- **`titles`:** كتابة على الشاشة `{kind, text, at, until?}`. الأنواع: `title` (مع `sub`)، و`note` تنبيه قصير أعلى الوسط، و`step` خطوة مرقمة بـ `n` تتراص يميناً، و`summary`. `held: true` يلغي حركة الدخول حين تستمر من اللقطة السابقة. تُكتب في `episodes/<ep>/titles.json` ويدمجها `scripts/merge-shots.mjs`.
- **حركات اليدين:** `knead` يعجن على سطح أمامه، و`cover_mouth` يغطي فمه بيده، و`carry` يحمل بيديه أمام بطنه ما في `hold` ويبقيه أثناء الكلام.
- **الفحص قبل الصوت:** `scripts/check-shots.mjs` يفحص الربط والأسماء والتوقيت المقدّر والرؤوس المقصوصة، و`scripts/contact-sheet.mjs` يصوّر إطارين من كل لقطة في لوحة واحدة.
- **`warm`** على الشخصية: عدد إطارات تُحسب كأن الحركة الأولى بدأت قبل اللقطة، فتظهر الوضعية مستقرة من أول إطار. مفيد عند إمساك غرض عبر قطع.
- **`values`** (للقطة وللغرض): قيم رقمية متدرجة. `{"ferry_load": 0.5}` ثابتة، أو `{"ferry_load": [{"to": 1}, {"at": {"line": "l1"}, "to": 0.8, "frames": 20}]}`: الأول قيمة البداية، وما بعده ينتقل بنعومة. رتّب المفاتيح زمنياً.
- `flags` تمر إلى الخلفية. `allowSilence` و`allowBlack` للصمت أو السواد المقصود. لقطة بلا جمل: `lines: []` ومدة من `padFrames`.

## الكاميرا

- **الأحجام:** `wide`، `medium`، `close`، `extreme_close`، `two_shot`.
- **الحركات:** `static`، `push_in` و`pull_out` (يلزمهما `to`)، `pan` (يلزمه `toFocus`)، `follow`، `shake`.
- **`focus`:** شخصية، أو anchor، أو قائمة، أو نقطة `{x,y,h}` (`h` ارتفاع الإطار بوحدات العالم). `RADIO_STUDIO_SHOTS` فيه تأطيرات جاهزة.
- `delay` و`frames` لتوقيت الحركة، و`dx` و`dy` لإزاحة التأطير. `cuts: [{at, camera}]` قطع كاميرا داخل اللقطة دون قطع التمثيل.
- الكاميرا تبقى داخل العالم دائماً، فقد يُزاح هدف قريب من الحافة عن المنتصف.

## الحركات

`params` المشتركة: `intensity` (0.2–1.8)، `tempo` (0.4–2)، و`hand` (`L`|`R`).

| الحركة | ملاحظة |
|---|---|
| `idle` `talk` | `idle` يصبح `talk` تلقائياً أثناء كلام الشخصية |
| `walk` `run` | الخطوة تتبع المسافة فلا تنزلق القدم. `run` لسلوان مشي سريع |
| `jump` | `height`، `count`، `every` |
| `wave` `think` `laugh` `scared` `gasp` `shrug` `sad_slump` `look_around` `lean_in` | |
| `point` | `aim` من -60 إلى 70 درجة |
| `explain` `proud_speech` | حركات كلام متتابعة |
| `count_fingers` | `count` |
| `sit` | `seat` ارتفاع المقعد بنسبة من الطول |
| `pick_up` | انحناء كامل. اجعل ظهور الغرض في `hold` مع أدنى نقطة (الإطار 16 تقريباً) |
| `fall` | سقوط هزلي جلوساً. لسلوان تعثّر فقط |
| `sip_tea` | أوضح في `three_quarter` و`side` |

## حدود معروفة

- `sit` و`pick_up` و`fall` في `front`: الركبتان تنفتحان إلى الجانبين. استعمل `three_quarter`، أو أخفِ الساقين خلف الطاولة.
- جلوس سلوان انخفاض للعباءة لا ثني ركبتين، فضعها خلف طاولة.
- الترجمة تغطي أسفل الإطار. لا تضع فيه غرضاً مهماً في `medium` و`close`.
- `pan` بين شخصيتين مختلفتي الطول قد يقص رأس الأطول. اضبطه بـ `dy` أو نقطة `{x,y,h}`.
- `jump` مع `medium` يخرج أعلى الرأس من الإطار. استعمل `wide`.
