# بحث الحلقة 01: العبّارة العنيدة

**طريقة التحقق:** لم أفتح المواقع مباشرة (WebFetch محجوب). قرأت النصوص الكاملة التي جلبها المنسق يوم 2026-12-29 إلى `/tmp/claude-0/s/197389529385/scratchpad/ep01src`. المجلد مؤقت، ومن يدقق لاحقاً يعود إلى الروابط. الاقتباسات حرفية من الملفات المذكورة.

## الهدف

**بعد الحلقة يستطيع الطفل أن** يشرح أن الجسم الثقيل يطفو إذا أزاح ماءً وزنه يساوي وزنه قبل أن يغمره الماء، ويُظهر ذلك بقطعة صلصال زيتي واحدة: كرة تغرق وقارب مجوّف يطفو.

**كيف نقيسه:** يشكّل الطفل القطعة نفسها مرتين، ثم يجيب عن «لماذا طفا القارب والوزن لم يتغير؟» بجواب فيه فكرتان: القارب أزاح ماءً أكثر، ووزن الماء المُزاح ساوى وزن القارب.

## نقاط التعلّم

كلها درجات نحو الهدف الواحد.

- **LP1:** الماء يدفع الأجسام إلى أعلى، ومقدار الدفع يساوي وزن الماء الذي أزاحته. (F1، F2)
- **LP2:** يستقر الجسم طافياً حين يزيح ماءً وزنه يساوي وزنه، وإن لم يستطع غرق. (F3)
- **LP3:** القطعة نفسها بالوزن نفسه تغرق كرةً وتطفو قارباً مجوّفاً، لأن القارب يزيح ماءً أكثر. (F4، F5، F7)
- **LP4:** كل حمل جديد يُنزل القارب أكثر. وإذا زاد الحمل كثيراً أو دخل الماء فقد يغرق، فالوزن يهم أيضاً. (F8، F9، F10، F11)

## المصادر

| الرمز | الجهة | الملف | الرابط |
|---|---|---|---|
| NOAA | الإدارة الوطنية الأمريكية للمحيطات والغلاف الجوي، Build a boat | `noaa_build.txt` | https://www.noaa.gov/office-education/outreach-communication/hands-on-science-activities/build-a-boat |
| NOAAP | الجهة نفسها، Boat Building Challenge | `noaa_boat.txt` | https://cdn.oceanservice.noaa.gov/oceanserviceprod/education/for_fun/BoatBuildingChallenge.pdf |
| JPL | NASA، مختبر الدفع النفاث (أصل النشاط: San Juan Institute Activity Series) | `jpl_density.txt` | https://sealevel.jpl.nasa.gov/files/archive/activities/ts2ssac1.pdf |
| NASA | NASA، مركز Glenn، Carol Hodanbosi | `nasa_arch.txt` | https://www.grc.nasa.gov/www/k-12/WindTunnel/Activities/buoy_Archimedes.html |
| TE | TeachEngineering، Mary R. Hebrank، جامعة ديوك (الدرس) | `te_float.txt` | https://www.teachengineering.org/lessons/view/duk_float_mary_less |
| TEA | الجهة والكاتبة نفسها (النشاط) | `te_boats.txt` | https://www.teachengineering.org/activities/view/duk_float_mary_act |
| SFI | Science Foundation Ireland | `sfi_boat.txt` | https://www.sfi.ie/site-files/primary-science/media/pdfs/col/design_a_boat.pdf |
| NSW | حكومة نيو ساوث ويلز، Transport for NSW | `nsw_loading.txt` | https://www.nsw.gov.au/driving-boating-and-transport/waterways-safety-and-rules/before-you-go-boating/loading-your-vessel |
| AAPW | الأكاديمية الأمريكية لطب الأطفال (الماء) | `hc_water.txt` | https://www.healthychildren.org/English/safety-prevention/at-play/Pages/Water-Safety-And-Young-Children.aspx |
| AAPJ | الأكاديمية نفسها (السترات) | `hc_jackets.txt` | https://www.healthychildren.org/English/safety-prevention/at-play/Pages/Life-Jackets-and-Life-Preservers.aspx |
| CPSC | لجنة سلامة المنتجات الاستهلاكية الأمريكية | `cpsc.txt` | https://www.cpsc.gov/node/19830 |
| SCH | مستشفى سياتل للأطفال | `sch_jackets.txt` | https://www.seattlechildrens.org/health-safety/injury-prevention/life-jackets-for-children-and-teens/ |

**الاستقلال:** عُدّ NOAA وNOAAP مصدراً واحداً، وJPL وNASA مصدراً واحداً، وTE وTEA مصدراً واحداً، وAAPW وAAPJ مصدراً واحداً. المصدران في كل صف من جهتين مختلفتين، ولا يذكر أي نص منهما أنه نقل عن الآخر.

**مصدر مستبعد:** استُبعد OpenStax كلياً لأن ناشره يشترط إذناً مسبقاً لإدخال نصه في النماذج اللغوية.

## جدول المعلومات

| المعرّف | المعلومة | المصدر 1 | المصدر 2 | ملاحظة |
|---|---|---|---|---|
| F1 | الماء يدفع الجسم إلى أعلى، حتى الجسم الذي يغرق | NASA عن مكعب ألمنيوم مغمور: "It would weigh less due to the fact it has a buoyant force" | TE: "water pressure pushes against any object it contacts, regardless of the orientation or location of the object within the fluid" | وعن الدفع عموماً، SFI: "Water pushes upwards with a force called ‘upthrust’." |
| F2 | قوة الدفع تساوي وزن الماء المُزاح، وكلما زاد زادت | NOAA: "the buoyant force is equal to the weight of the water displaced by the object" | NASA: "the buoyant force on a submerged object is equal to the weight of the fluid that is displaced by the object" | وعن الزيادة، NOAA: "The more water a boat displaces, the greater the buoyant force."، وSFI: "The more water that the boat displaces the more it will float" |
| F3 | الجسم الطافي يزيح ماءً وزنه يساوي وزنه، وإن عجز عن ذلك غرق | TE: "When an object floats, it displaces a volume of water whose mass is equal to the object's own mass. If it can't displace this much water, the object sinks." | JPL: "For any floating object, the buoyant force equals the weight of the liquid displaced" ثم "A plastic boat which holds 500 ml of water will support 500 g of any denser material." | TE ينص على المساواة وعلى الغرق. JPL ينص على الدفع ويطبقه: الماء المُزاح يحمل ما يزن مثله. TE يقول «كتلة»، وتساوي الكتلتين يعني تساوي الوزنين في المكان نفسه |
| F4 | كرة الصلصال تغرق، والقطعة نفسها تطفو إذا شُكّلت قارباً | SFI: "Suggest they first roll the Plasticine into a ball and put it into the water. What happens? (It sinks)." ثم "Now see if they can get it to float." | TE: "Clay, therefore, can be a floater or a sinker, depending on its shape." | |
| F5 | القارب المجوّف الطافي يزيح ماءً أكثر مما تزيحه الكرة الغارقة | TE: "the floating boat displaced more water than the sunken lump of clay did" | NOAA: "A wide or hollow shape can displace more water than a compact or dense shape." | المقارنة بالصلصال من TE، والقاعدة العامة من NOAA. لذلك يرتفع سطح الماء مع القارب أكثر منه مع الكرة |
| F6 | ما كان أقل كثافة من الماء يطفو | NOAA: "If the object is less dense than water, it will float." | JPL: "Objects with a specific gravity of less than one will float" | للشرح الإضافي فقط. دور الهواء المحبوس في «محذوف» |
| F7 | السفن ثقيلة وتطفو لأن شكلها يزيح ماءً كثيراً | SFI: "SHIPS ARE HEAVY but they are shaped so that they push aside lots of water." (جُمعت أسطر الملصق) | NOAAP: "Boat hulls are designed to displace a volume of water that weighs more than the boat and its cargo." (جُمعت أسطر العمود) | |
| F8 | كلما زاد الحمل نزل القارب أكثر في الماء | TE عن مكعبات بالحجم نفسه: "It has to extend even more deeply into the water than the hollow block, down to where the water pressure is high enough to counteract its greater mass." | NSW: "a heavy load at the rear can cause the stern to sit lower in the water" | NSW عن مؤخرة المركب حيث الحمل. والتعميم على القارب كله يلزم من F3: وزن أكبر يحتاج ماءً مُزاحاً أكثر |
| F9 | الحمل الزائد يُغرق القارب | NOAA: "keep adding the weights until it finally sinks" | JPL: "Continue this until the boat sinks." | ويسنده SFI: "take more ‘passengers’ before it sinks". للقوارب الحقيقية، NSW: "Overloading, uneven weight distribution or unexpected movement can cause your vessel to capsize or be swamped" |
| F10 | إذا دخل الماء مكان الهواء ثقل الجسم وقد يغرق | SFI عن الغوّاص اللعبة: "The pen top now has more water in it, making the diver heavier, so it sinks." | TE عن زورق: "if the canoe tipped over, filled with water, and sank" | لا يغرق كل قارب امتلأ ماءً؛ فالخشبي قد يبقى طافياً |
| F11 | يوزَّع الحمل بالتساوي، وإلا مال القارب وقد يدخله الماء | TE: "they require careful balancing of the cargo and passengers, or else they become unstable and prone to tip and take on water" | NSW: "Passengers and load need to be distributed evenly to maintain appropriate freeboard and trim." | ويسنده NOAA: "too many on one side can throw off the balance and cause it to sink faster"، وJPL: "distributed evenly to avoid tipping of the boat". كلمة «أسرع» من NOAA وحدها |
| F12 | للسفن والقوارب حد حمولة تحدده جهة مختصة | NSW: "All vessels have maximum limits for:" الأشخاص والوزن، و"the capacity and load are set by the manufacturer" | TE عن خط التحميل: "The letters on either side of the circle indicate the organization that certified the load level." | انظر «حد الحمولة» أدناه |
| F13 | على هيكل السفينة قد تُرسم علامة تبيّن حد التحميل الآمن | TE: "the Plimsoll lines painted on the hulls of ships, which indicate how fully ships can be safely loaded" | NSW: "you must follow the load and capacity shown on the Australian Builders Plate (ABP) or similar plate, or the safety label" | المشترك بينهما: الحد مكتوب أو مرسوم على المركب. الخط على الهيكل من TE وحده، واللوحة من NSW وحده |
| F14 | يلبس الأطفال سترة النجاة على القارب وقرب الماء | AAPJ: "Your children should wear life jackets at all times when on boats or near bodies of water." | SCH: "Children between the ages of 6 and 11 should also wear a life jacket while on docks and river banks." | يشمل المرسى نفسه |
| F15 | يلبسها الكبار أيضاً | AAPJ: "Adults should wear life jackets for their own protection and to set a good example." | SCH: "adults are the best role model for wearing life jackets" | |
| F16 | السترة بالمقاس الصحيح وكل أحزمتها مغلقة | AAPJ: "It should always be worn as instructed with all straps fastened." | SCH: "Fasten all straps, zippers and ties for best protection." | |
| F17 | السترة لا تغني عن مراقبة بالغ | AAPJ: "life jackets and life preservers should never be substitutes for adult supervision" | SCH: "do not take the place of adult supervision" | |
| F18 | قليل من الماء خطر على الصغار، فلا يُترك وعاء ماء دون مراقبة | AAPW: "Young children can drown in as little as an inch or two of water" | CPSC: "Young children can drown quickly in even small amounts of water." | المصدران عن الأطفال الصغار خاصة |
| F19 | يُفرَّغ الوعاء فور الانتهاء | AAPW: "Empty water containers immediately after use" | CPSC: "After using a bucket, always empty and store it where young children cannot reach it." | |
| F20 | القارب الأوسع والأعمق، أي الأكبر سعة، يحمل أكثر | NOAA: "flat, wider designs displaced more water and stayed afloat longer" و"Deeper designs also had a better chance of holding their load." | JPL: "the volume in ml of your boat also equals the mass it can carry in grams" | حساب JPL يهمل وزن القارب نفسه. والواسع القليل العمق أضعف إذا مال، NOAA: "the low edges let water rush in" |

## حد الحمولة: ما ثبت وما لم يثبت

كان المتوقع أن يبقى الحد بمصدر واحد، لكن في `te_float.txt` فقرة عن خطوط التحميل تدعمه باستقلال عن NSW.

- **ثبت بمصدرين:** الحمل الزائد يُغرق القارب (F9). وتوجد حدود حمولة تحددها أو تعتمدها جهة مختصة (F12).
- **بمصدر واحد:** أن ذلك يشمل **كل** المراكب بلا استثناء (NSW: "All vessels"). أما TE فيتحدث عن السفن.
- **الأثر:** الجملة الإلزامية في `season.md` تقول «لكل قارب حد حمولة يحدده المختصون». قرر المنسق اعتماد الصيغة المثبتة بمصدرين بدلها: **«للعبّارة حد حمولة يحدده المختصون، ولا نتجاوزه أبداً.»**

**ما يصح أن يظهر على العبّارة:**

- علامة حد على الهيكل أو لوحة حمولة، يضعها مختص بالغ لا طفل. تصميم العلامة خيالي، ولا تُنسخ الرموز الرسمية ولا حروف هيئات حقيقية.
- الماء تحت العلامة دائماً بعد التحميل، والصناديق موزعة بالتساوي، والثقيل منها في الأسفل. (وضع الثقيل في الأسفل من NSW: "Always stow heavy items as low as possible"، ويسنده TE: "keeping the center of gravity low")
- سترات مقفلة للجميع، كباراً وصغاراً، على المرسى وعلى العبّارة، وبالغ يراقب.
- الكبار يبنون العبّارة، والمختص يفحصها قبل التحميل.

## الصياغة العربية المقترحة

| الموضع | الجملة |
|---|---|
| اكتشاف | «القطعة نفسها والوزن نفسه! الكرة أزاحت ماءً قليلاً فغرقت، والقارب أزاح ماءً أكثر فطفا.» |
| تطبيق | «تنزل العبّارة في الماء حتى يصير وزن الماء الذي أزاحته مساوياً لوزنها مع حمولتها، فتطفو. وللعبّارة حد حمولة يحدده المختصون، ولا نتجاوزه أبداً.» |
| تلخيص | «الثقيل يطفو إذا أزاح ماءً وزنه يساوي وزنه قبل أن يغمره الماء.» |

الأقصر لعمر 7 سنوات: **«يطفو الثقيل إذا أزاح ماءً يزن مثله.»**

### صياغات خاطئة نتجنبها

| لا نقول | لماذا | البديل |
|---|---|---|
| «الوزن لا يهم» | الحمل الزائد يُغرق (F9) | «الوزن وحده لا يكفي لنعرف» |
| «الخفيف يطفو والثقيل يغرق» | هذا هو الوهم | جملة التلخيص |
| «القارب أخف من الكرة» | القطعة نفسها بالوزن نفسه | «أزاح ماءً أكثر» |
| «يطفو لأن فيه هواء» فقط | الدرس هو الماء المُزاح، ودور الهواء لم يثبت بمصدرين | «تجويفه يجعله يزيح ماءً أكثر» (F5) |
| «كل مجوّف يطفو» | يغرق إذا زاد حمله أو امتلأ ماءً | «المجوّف قد يحمل أكثر، وله حد» |
| «يطفو لأنه عريض» | العرض وحده لا يكفي؛ في تجربة NOAA حملت صفيحة قصدير مسطحة قليلاً ثم "water starts coming in and the foil sinks" | «واسع وله جوانب تمنع الماء» |
| «الماء لا يدفع ما يغرق» | يدفعه، لكن بأقل من وزنه (F1) | «دفعُ الماء لم يكفِ» |
| «أزاح ماءً بحجمه» للطافي | الطافي يزيح حجم الجزء المغمور فقط | «ماءً يزن مثله» |

## الفهم الخاطئ الشائع

- **الوهم:** «كل ثقيل يغرق». يفنّده F4 وF7.
- **الوهم المعاكس الذي قد تصنعه الحلقة:** «إذا كان الشكل صحيحاً حملنا ما نشاء». يعالجه LP4 وعلامة الحد.
- **خلط متوقع:** أن كل شكل مجوّف أو واسع يطفو دائماً. الصحيح أنه **يستطيع** أن يزيح ماءً أكثر (NOAA: "can displace")، ويبقى له حد (F5، F9).
- **خلط متوقع:** أن الكرة الغارقة ترفع الماء أكثر لأنها «في الأسفل». الصحيح عكسه (F5)، ويذكر TE أن النتيجة قد تفاجئ الطلاب.

لا أملك مصدراً يقيس مدى شيوع هذه الأوهام، فلا يُقال «معظم الناس يظنون».

## حدود التبسيط: أين يصبح خطأً

- **«قبل أن يغمره الماء»** تصلح لقارب مفتوح. الجسم المغلق قد يُغمر ثم يصعد، كالغوّاص اللعبة في SFI. لا نعمم الجملة على ما يعمل تحت الماء.
- **«الشكل هو السر»** تصح لمادة أكثف من الماء كالصلصال. أما المادة الأقل كثافة من الماء فتطفو ولو كانت كتلة مصمتة (F6)، فلا يُعرض طوف خشبي دليلاً على الدرس.
- **«المجوّف يزيح أكثر»** تصح ما دام الماء خارج التجويف. إذا امتلأ زال أثره (F10).
- **الطفو غير الثبات:** قد يزيح القارب ما يكفي ثم ينقلب لأن حمله مائل (F11).
- **«يزن مثله»** تعني القارب وكل ما فيه، لا القارب الفارغ.
- **شرح TE بالضغط والمساحة** مبسط وقد يوحي بأن الاتساع وحده يكفي. لا يُستعمل في الحلقة.
- الماء المالح أكثف من العذب فيرتفع القارب فيه أكثر. البحيرة عذبة في القصة، ولا حاجة إلى ذكره.

## ثلاث طرق لإظهار المفهوم بالفعل

1. **الميزان ثم الماء:** توزن القطعة كرةً ثم قارباً، فتبقى القراءة نفسها. ثم توضع كلٌّ في الماء. على الشاشة: «القطعة نفسها والوزن نفسه، تغيّر الشكل فقط».
2. **خط الماء على الوعاء:** علامة للسطح قبل التجربة، وعلامة مع الكرة الغارقة، وعلامة أعلى مع القارب الطافي. هكذا يُرى الماء المُزاح (F5).
3. **القارب ينزل مع كل صندوق:** علامات متساوية على جانب النموذج، وكل صندوق يُنزله درجة. ثم يُتجاوز الحد في الوعاء فقط، فيدخل الماء ويغرق النموذج (F8، F9، F10).

**قاعدة للرسم:** السطح مع القارب أعلى منه مع الكرة، والجزء المغمور يزداد مع كل حمل ولا ينقص أبداً.

## التجربة المنزلية الآمنة: كرة وقارب

لم أنفّذ هذه التجربة. الخطوات مبنية على TEA وSFI، والمقاسات غير المنسوبة اقتراح مني، فليجرّبها بالغ قبل اعتماد أرقامها في الحلقة.

**المواد:** قطعة صلصال زيتي لا يتصلب، نحو 50–60 غراماً (TEA: "non-hardening modeling clay, 1/2 stick (~2 ounces or 50-60 grams) per student"). وعاء ماء واسع، وفي TEA عمقه 15 سم تقريباً على الأقل ("at least 6 inches deep"). مناشف ورقية، وشريط لاصق للعلامات، وأحمال صغيرة متشابهة مثل القطع النقدية.

**الخطوات:**

1. يحضر بالغ ويبقى بجانب الوعاء حتى تفريغه.
2. ضع علامة عند سطح الماء.
3. كوّر القطعة وتوقّع ما سيحدث، ثم أنزلها برفق. ضع علامة جديدة للسطح.
4. أخرجها وجففها جيداً.
5. شكّل القطعة **نفسها** وعاءً واسعاً رقيقاً له جوانب مرتفعة، دون ثقوب ودون إنقاص شيء.
6. ضعه على الماء برفق، وضع علامة للسطح.
7. أضف الأحمال واحداً واحداً، موزعةً بالتساوي، وراقب نزوله حتى يغرق.
8. يفرّغ البالغ الوعاء فوراً ويخزنه بعيداً عن الصغار، وتُغسل الأيدي.

**ما يراه الطفل:** الكرة تغرق، والقارب يطفو، والسطح مع القارب أعلى قليلاً منه مع الكرة. كل حمل يُنزل القارب، ثم يغرق.

| خطأ متوقع | العلاج |
|---|---|
| القارب يغرق فوراً | الجوانب قصيرة أو فيه ثقب: ارفعها وسدّه |
| يميل ويدخله الماء | وزّع الحمل وسوِّ القاع |
| الصلصال صار طرياً جداً | جففه بين المحاولات، أو خذ قطعة احتياطية وابدأ المقارنة بها من جديد (TEA: "the clay may become too wet to work with") |
| فرق السطح لا يُرى | استعمل وعاءً أضيق وعلامة رفيعة |
| أُضيف صلصال أو نُزع | المقارنة لم تعد عادلة: أعد التجربة بالقطعة كاملة |

**السلامة:**

- لا تجربة دون بالغ حاضر، ولا يُترك الوعاء لحظة وفيه ماء (F18). الماء الضحل ليس آمناً للصغار.
- يُفرَّغ الوعاء فور الانتهاء (F19).
- الصلصال ليس للأكل، والقطع الصغيرة بعيدة عن الإخوة الصغار. هذا احتياط تحريري، ولا أنسبه إلى المصادر.
- التجربة في وعاء فقط: لا بحيرة ولا مسبح ولا حوض استحمام. **ولا يصنع الأطفال قارباً أو طوفاً يركبونه.** هذا ضابط من `season.md`.
- لا يُشرب ماء التجربة، ويُمسح ما انسكب حتى لا ينزلق أحد (NOAA: "Supervise use of water to avoid spills or slipping.").
- لا حرارة ولا كهرباء ولا أداة حادة.

## أرقام يمكن أن تظهر في القصة

الأرقام مثال حسابي متسق لنموذج خيالي، لا نتيجة قياس. الفرض: صندوق مستطيل قائم الجوانب، قاعدته 20×10 سم وارتفاعه 8 سم، ووزنه فارغاً 400 غرام، وكل صندوق حمولة 100 غرام، والماء عذب، والحمل موزع بالتساوي. فكل 1 سم نزول يزيح 200 سم³، أي نحو 200 غرام. أساس الحساب أن المليلتر من الماء يزن غراماً، ومصدره JPL وحده ("The density of water, 1 g/ml")، فلا يُذكر معلومةً في الحلقة.

| الصناديق | الوزن الكلي | الغاطس | الباقي فوق الماء |
|---|---|---|---|
| 0 | 400 غ | 2 سم | 6 سم |
| 2 | 600 غ | 3 سم | 5 سم |
| 4 | 800 غ | 4 سم | 4 سم |
| 6 (علامة حد النموذج) | 1000 غ | 5 سم | 3 سم |
| 12 | 1600 غ | 8 سم | 0، يصل الماء إلى الحافة |

- المناسب للحوار: «كل صندوقين يُنزلان النموذج سنتيمتراً واحداً». يليق بنوير، وهو صحيح لهذا النموذج وحده.
- قد يغرق النموذج قبل 12 صندوقاً إذا مال أو تموّج الماء. لا يُقال «يحمل 12 صندوقاً بأمان».
- إن تغيّر شكل النموذج أو جوانبه المائلة في الرسم، يُعاد الحساب.

**لا يصح دون قياس أو مختص:**

- حمولة العبّارة الحقيقية بالأطنان أو عدد ركابها. يكفي «الحد الذي وضعه المختص».
- نقل أرقام النموذج إلى العبّارة بالضرب في الحجم.
- عدد القطع النقدية التي سيحملها قارب الطفل في بيته.
- مقدار ارتفاع الماء بالمليمتر في التجربة المنزلية.
- كم ضعفاً من وزنها تحمل السفينة.

## مصطلحات مبسطة

| المصطلح | الشرح للطفل |
|---|---|
| يطفو | يبقى عند سطح الماء ولا ينزل إلى القاع |
| الماء المُزاح | الماء الذي أبعده الجسم ليأخذ مكانه |
| قوة الطفو | دفع الماء للجسم إلى أعلى |
| مجوّف | في داخله فراغ، مثل الوعاء |
| الغاطس | المسافة من سطح الماء إلى أسفل القارب |
| الحمولة | ما يحمله القارب من ناس وأشياء |
| حد الحمولة | أكبر حمل مسموح به، يحدده المختصون |
| الكثافة (اختياري، والأفضل تركه) | مقدار ثقل الشيء بالنسبة إلى حجمه |

## ملاحظات ملزمة للكتابة

- عمر تالة 11 ونوير 10، وSCH ينص على السترة للأعمار 6–11 على المرسى. فكل مشهد لهما في `lake_dock` يحتاج سترة نجاة، ولم يرد ذلك في وصف لباسهما. **يلزم تجهيز سترة للشخصيات قبل الرسم.**
- الوهموش يغيّر تصرف الناس لا الفيزياء: لا تغرق العبّارة لأن الناس صدّقوه.
- إنزال الحمولة إلى الرصيف، لا رميها في البحيرة.

## محذوف: لم يثبت

| المعلومة | السبب | الأثر على القصة |
|---|---|---|
| **كل** مركب بلا استثناء له حد يحدده مختص | مصدر واحد (NSW) | يُقال «للعبّارة حد». راجع قسم حد الحمولة |
| الصلصال الزيتي «لا يذوب في الماء» | المصدران يقولان "non-hardening" و"Plasticine" فقط | يُسمى «صلصال زيتي لا يتصلب»، ولا يُقال «لا يذوب» |
| ضرر أكل الصلصال أو العجين المالح | لا مصدر في النصوص المحفوظة | يبقى التنبيه «ليس للأكل» دون ادعاء طبي |
| خط الحد المرسوم على الهيكل موجود على كل عبّارة | الخط من TE وحده وعن السفن | يظهر على عبّارتنا، ولا يُقال إنه على كل عبّارة |
| تاريخ خطوط التحميل وSamuel Plimsoll وأعداد السفن الغارقة | مصدر واحد (TE) | لا يُذكر |
| قصة أرخميدس في الحمّام | مصدر واحد (NOAAP)، ويختمها بمزحة | لا تُذكر |
| الهواء المحبوس هو ما يجعل القارب المجوّف يطفو | مصدر واحد (SFI) وعن قشر البرتقال والغوّاص اللعبة | يُشرح التجويف بالماء المُزاح، لا بالهواء |
| الحمل المائل يُغرق القارب «أسرع» | السرعة من NOAA وحدها | يُقال «يميل وقد يدخله الماء» (F11) |
| الخشب يطفو عادةً لأنه أقل كثافة من الماء | مصدر واحد (TE) | لا يُذكر. منع الطوف باقٍ بحكم `season-fact-check.md` |
| العقوبة القانونية على الحمل الزائد | مصدر واحد (NSW) وتخص بلداً واحداً | لا تُذكر |

لم يُستشهد بـACS (صفحة حماية فارغة) ولا بـAMSA (خطأ 403)، كما أفاد المنسق.
