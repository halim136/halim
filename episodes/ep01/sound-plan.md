# خطة الصوت: الحلقة 01

كل الأصوات أصلية ومولّدة بالكود في `scripts/synth-audio.mjs`. للتوليد: `node scripts/synth-audio.mjs --only <الاسم>`، وللقياس `--check`.
الأسماء بالإنجليزية هي معرّفات `music` و`sfx` في `shots.json`. ‏«l» رقم الجملة في المشهد.

## المقطوعات

| المعرّف | الجو | المدة |
|---|---|---|
| `theme_open` | لحن البداية، وفيه النغمة المميزة (سؤال من أربع نغمات) | 20.6 ث |
| `theme_end` | النغمة نفسها هادئة، للنهاية والأسماء | 22.9 ث |
| `dock_calm` | المرسى الهادئ | 21.8 ث |
| `curious` | الفضول والتجربة، وفيه فراغات للكلام | 23.1 ث |
| `playful` | المرح والسوق | 22.9 ث |
| `tension_light` | قلق خفيف غير مخيف | 20.9 ث |
| `sad_soft` | حزن رقيق | 21.8 ث |
| `onion_epic` | العبور «الملحمي» للبصلة، وبعد كل جملة عظيمة صفير صغير | 24.0 ث |
| `celebrate` | الاحتفال | 21.8 ث |

## المشاهد

| م | الموسيقى والجو | المؤثرات |
|---|---|---|
| 1 | `playful` حتى l010، ثم بلا موسيقى في l011 | `splash_small` و`bottom_tap` (المفتاح)، `water_pour` و`flower_bloom` (الأصيص)، `on_air`، `tick` |
| 2 | `theme_open` في لقطات مجموعها 20.5 ث، ثم بلا موسيقى لصدى «متأكد؟» | `wind_mountain` مع الصدى |
| 3 | `playful` | `bread_pat` مع كل رغيف، `birds` (البوق القديم)، `rumor_pop` (فقاعات الهمس)، `whoosh` |
| 4 | `curious`، وتتوقف قبل l006 «مسألة وقت»، وتعود من l007 | `wind_mountain`، `pebbles_roll`، `pop` (الولادة)، `baqbaq_grow` قبل l008 |
| 5 | `dock_calm` حتى l004، ثم `tension_light` | `ferry_horn`، `bell_dock`، `dock_lap`، `cart_wheels`، `box_down`، `rope_creak`، `crowd_gasp` (l006)، `crowd_sigh` مع كل حمل يُرفع |
| 6 | `playful` حتى l007، `sad_soft` في l008 و l009، `tension_light` من l010 | `birds`، `gasp_hit` (l005)، `cup`، `cart_wheels` خافتاً، `gate_creak` (الباب) |
| 7 | `dock_calm` ثم `curious` من l002، و`onion_epic` من l008 إلى آخر العبور | `vest_click`، `gate_creak`، `scale_settle`، `ferry_horn`، `bell_dock`، `dock_lap`، `wind_flag` (المناديل) |
| 8 | `playful`، وتتوقف عند l005 | `bell_dock`، `sniff` متكرراً بفواصل، `sign_flip` ثلاث مرات، `sad_slide` (l009) |
| 9 | `tension_light` حتى l006، وبلا موسيقى من l007 | `baqbaq_grow` (l004)، `tape_zip`، `book_thud`، `paper_flip`، `snore_soft`، `cart_wheels` خافتاً (العربة الثانية)، `dock_lap` |
| 10 | `sad_soft` حتى l009، ثم `curious` | `wind_mountain`، `tape_zip`، `boing` (قفزة فُتات)، `idea_ding` (l013)، `pop` لكل أداة من الجيب |
| 11 | `curious` | `water_pour`، `clay_squish`، `scale_settle`، `splash_small` ثم أصغر ثم `splash_tiny`، و`bottom_tap` لكرة الغرام |
| 12 | `curious` حتى l003، ثم صمت الدهشة في l004 و l005، وتعود من l006 | `clay_squish`، `helmet_flip`، `splash_tiny` (الهبوط على الماء)، `scale_settle`، `splash_small`، `idea_ding` (l009) |
| 13 | `curious` حتى l013، وبلا موسيقى تحت جملة الاكتشاف l014، ثم `celebrate` في l016 | `chalk`، `boing` و`box_down` (فُتات على المقعد)، `book_thud`، `paper_flip`، `idea_ding` (l005)، `water_pour`، `flower_bloom` |
| 14 | `dock_calm` | `gate_creak` خافتاً (الباب)، `splash_tiny` مع كل صندوق، `idea_ding` (l008)، `chalk` (الخط) |
| 15 | `playful` حتى l006، وتتوقف عند l007، ثم `dock_calm` من l009 | `splash_tiny` مع كل صندوق، `sink_glug` (الغرق)، `water_drip` (النظارة)، `water_pour`، `flower_bloom` (l014) |
| 16 | `tension_light` حتى l005، **وبلا موسيقى من l006 إلى l009**، ثم `tension_light` في l010، و`curious` من l011 | `fanfare` خافتة (l005)، `box_down` (الصينية)، `wind_flag` (الوشاح)، `crowd_gasp` (l009)، `dock_lap` في أول المشهد فقط |
| 17 | `curious` حتى l006، `celebrate` من l007 إلى l009، ثم `curious` | `scale_settle`، `clay_squish`، `bread_pat`، `water_pour`، `splash_small`، `baqbaq_shrink` (l008 و l010)، `applause` (l007) |
| 18 | `tension_light` حتى l004، وبلا موسيقى أثناء حبس الأنفاس، `dock_calm` من l005 إلى l008، `sad_soft` من l009 | `box_down`، `cart_wheels`، `rope_creak`، `crowd_gasp`، `crowd_sigh` (الاستقرار)، `baqbaq_shrink`، `book_thud` |
| 19 | `onion_epic` في l001 و l002 (صدى نكتة 7)، ثم `dock_calm`، وتتوقف قبل اللازمة في l007 | `ferry_horn`، `dock_lap`، `baqbaq_shrink`، `baqbaq_pebble` (آخر l007) |
| 20 | `celebrate` حتى l002، وبلا موسيقى من l003 إلى إضاءة المصباح، ثم `theme_end` | `oven_puff`، `sign_flip`، `horn_new` (بعد l002)، `lamp_on` (قبل l005)، `birds` (l006) |
| 21 | `curious`، وتتوقف عند l007 وفي ثواني التفكير بعد l009 | `water_pour`، `clay_squish`، `splash_small`، `coin_drop` لكل قطعة، `tick` في وقت التفكير |
| 22 | `playful` حتى l006، وتتوقف في l007 و l008، ثم `theme_end` للأسماء | `box_down` خافتاً (الحصاة على الرف)، `snore_soft` (الكرسي)، `crickets`، `wind_mountain` مع الصدى |

`horn_old` للبوق القديم حين يُسمع أو يُجرَّب (3 أو 6). `splash_big` و`bubbles` احتياط: لا شيء كبير يسقط في البحيرة في السيناريو، والعبّارة لا تغرق.

## صمت الاعتذار (المشهد 16)

- 3 ثوانٍ على الأقل قبل l007 «وأنا لم أسأل»، و3 بعد l008 «وأعتذر لكم».
- في لقطات l006 إلى l009: ‏`music: null`. فتلاشي الموسيقى (1.5 ث) يحدث داخل اللقطة التي قبلها، ولا يأكل من الصمت.
- لا مؤثرات في الثواني الست. أي مؤثر طويل قبلها ينتهي قبل بدايتها: `dock_lap` طوله 8 ث، فلا يبدأ في آخر 8 ثوانٍ قبلها.
- إن بدا الصمت التام كأن الصوت انقطع، فالبديل `dock_lap` وحده بـ `gain: -8`، بموافقة المنتج.

## قواعد المزج

- كل المقطوعات بجهارة `studio_bed` نفسها، فتبقى `--music-gain -18` كما هي، والموسيقى تنخفض تحت الكلام آلياً.
- مؤثرات الأجواء (`dock_lap` و`wind_mountain` و`crickets`) خافتة أصلاً ولا تتكرر آلياً: تُستدعى مرة أخرى عند الحاجة.
- مؤثرات المشهد التجريبي أعلى من الجديدة، ومنها `sad_slide` و`boing` و`fanfare` و`giggle`: ابدأ لها بـ `gain: -6`.
- لا يوضع مؤثر عالٍ فوق جمل التعلّم: 13 (l014)، 15 (l009)، 18 (l006)، 20 (l004)، 22 (l002).
