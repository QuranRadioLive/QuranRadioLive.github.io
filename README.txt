Quran Radio PWA - static files, no build step.
Host: GitHub Pages (free): create a public repo, upload ALL files in this folder to the repo root, Settings > Pages > Deploy from branch (main, /root). The app will be at https://<user>.github.io/<repo>/ (works under a subpath: all links are relative).
Per-station link: <app-url>/?s=<id> (ids are in data.js, e.g. ?s=egypt, ?s=muhammad-refaat-r1). Browsers need one tap to start audio.
Credits: audio streams from mp3quran.net (backup.qurango.net, cdn.mp3quran.net) and Egyptian National Media Authority (misrquran.gov.eg). No audio is hosted here.
Third-party: hls.js (Apache-2.0), qrcode-generator by Kazuhiko Arase (MIT).
SEO/discovery: title, description, keywords, Open Graph/Twitter cards (og-image.png is the banner), JSON-LD in index.html; sitemap.xml and robots.txt point to https://quranradiolive.github.io/ - update that domain in those two files and in index.html (canonical, og:url, og:image) if the host ever changes. Shared links carry ?src=share; the first src a visitor arrives with is stored locally (localStorage qr-src), so a future Cloudflare Web Analytics beacon can segment by the src query param. No beacon is included.

Playback robustness (v17):
- A station may list several sources: {"type":"multi","urls":[primary,backup]}. Each URL is routed by extension - .m3u8 goes through hls.js, anything else plays natively - so a plain MP3 stream is never run through the HLS player.
- Cairo Quran Radio now lists the MP3 relay first and the official webvideocore HLS second, because the official stream is a video encode (~530 kbps) whose manifest intermittently returns 404.
- HLS playback is pinned to the lowest rendition (audio bitrate is identical across renditions; only the video differs) and a manifest error fails over immediately instead of waiting for the 14s stall watchdog.
- The "now playing" equalizer animates transform instead of height so it no longer forces a layout every frame.

Sleep timer + share-ayah image (Phase 1, Dec 2026):
- Sleep timer: moon button in the player bar (#slp) -> dialog with 15/30/45/60 minutes and "off". While a timer runs the status line under the station name shows the remaining time (and the driving-mode screen shows it too). Expiry sets the same flags as the stop button (userPaused=true, wantPlay=false, clearTimeout(sysT)) then pauses, so the auto-resume-on-system-pause logic does not fight it. Any user-initiated play (bar button, station tap, drive mode, lock-screen play) clears the timer. The deadline is stored in localStorage "qr-sleep", so a reload keeps it.
- Share ayah as image: only on surah stations (type:"surah"), where the app knows the surah. The card is drawn on a canvas (no library) at 1080 px wide, deep green + gold, Scheherazade New (fonts/scheherazade-ar.woff2 + -latin), logo, app name, surah name + ayah number, the ayah in Uthmani script, the reciter, and the app link; JPEG q0.93 (~80-120 KB). Shared through the Web Share API with a file when the browser supports it (WhatsApp etc.), otherwise downloaded. The ayah number is chosen by the user in the dialog: the audio streams carry no ayah metadata, so the app never guesses which ayah is playing.
- Quran text: quran/001.json ... 114.json, one file per surah (array of ayah strings, index 0 = ayah 1), fetched lazily and then served from the service worker cache. Source: Tanzil Uthmani 1.1, see quran/LICENSE-TANZIL.txt (CC BY 3.0, attribution and the tanzil.net link are shown in the share dialog). Tanzil includes the basmala at the start of the first verse of every surah; the app hides that prefix when showing verse 1 (surah 1 keeps it because there it is verse 1). The stored text is untouched.
- Service worker cache bumped to quran-radio-v42.

المرحلة ٢ (ديسمبر ٢٠٢٦): الآن/التالي، بحث واحد، المفضلة وآخر ما سمعت
- «الآن / التالي» في الرئيسية لإذاعة القرآن الكريم من القاهرة: المصدر واجهة الإذاعة الرسمية
  POST https://api.misrquran.gov.eg/api/RadioProgrammeSchedule/GetByDay (نفس بيانات «يعرض الآن» في misrquran.gov.eg)،
  وترجع جدول اليوم كامل (fromTime/toTime/title). تُقرأ مرة كل يوم وتُخزَّن في localStorage باسم qr-sch-YYYY-MM-DD
  (يوم القاهرة)، وتُعاد كل ٣٠ دقيقة، والوقت يُحسب بتوقيت القاهرة مهما كان توقيت المستخدم. لو الطلب فشل أو رجع فاضي
  الكارت يختفي تمامًا، ومفيش أي برنامج مُخترع. لو مفيش فقرة مطابقة للحظة الحالية (فاصل دقيقة بين فقرتين) بيعرض
  آخر فقرة بدأت. الضغط على الكارت بيشغّل إذاعة القاهرة.
  ملاحظة: إذاعة القرآن الكريم السعودية مفيش لها جدول منشور متاح؛ مفيش كارت لها.
- خانة بحث واحدة: أسماء القراء والإذاعات + أسماء السور (وبالرقم كمان). نتائج السور بتظهر أول حاجة في قسم «السور»
  والضغط عليها بيشغّل السورة على آخر محطة سور استُخدمت، وإلا على «المنشاوي - الختمة الجديدة».
- «المفضلة» (نجمة على كل بطاقة، localStorage qr-fav) و«آخر ما سمعت» (آخر ٦ محطات، localStorage qr-recent)
  بيظهروا كأقسام أول ما تفتح التطبيق، وبيفضلوا محفوظين بعد إغلاقه.

المرحلة ٣ (ديسمبر ٢٠٢٦): متابعة الختمة
- كارت «الختمة» في الرئيسية تحت كارت «الآن/التالي». أول مرة بيعرض «ابدأ» وبيفتح نافذة يختار فيها المستخدم
  القارئ (من القراء اللي عندهم المصحف كامل ١١٤ سورة: المنشاوي الختمة المرتلة، الطبلاوي المجود، المنشاوي المجود،
  الحصري المعلم) + السورة اللي يبدأ منها + هدف الختمة (بدون موعد / ٣٠ / ٦٠ / ٩٠ يوم).
- الحفظ في localStorage باسم qr-kh: {reciter, surah, days, done[], start, at}. مفيش حساب ولا سيرفر ولا أي بيانات تطلع من الجهاز.
- التقدّم محسوب بعدد آيات السور اللي خلصت (من ٦٢٣٦ آية) مش بعدد السور، لأن السور مختلفة الطول؛ والجزء بيتحسب من
  جدول بدايات الأجزاء الثلاثين. السورة بتتحسب «خلصت» لما صوتها يخلص (حدث ended) مع أي قارئ، والوضع (surah) بيفضل
  أول سورة لسه ما خلصتش من مكان المستخدم، وبيتحدّث لو السورة دي خلصت.
- «كمّل من سورة …» بيشغّل السورة دي على القارئ المختار من نفس مكانه. الكارت بيعرض النسبة، عدد السور، الجزء، وباقي كام سورة.
- «تصفير الختمة» بيمسح qr-kh بعد تأكيد. كل الكود داخل try/catch ومعزول: لو التخزين اتفشل أو حصل خطأ، التشغيل العادي
  للتطبيق مابيتأثرش.

المرحلة ٤ (ديسمبر ٢٠٢٦): البحث بالآية + مواقيت الصلاة
- البحث بالآية: نفس خانة البحث الموجودة. لما الكتابة تبقى ٣ حروف أو أكتر بيظهر قسم «الآيات» تحت «السور»،
  بنتيجة لكل آية فيها كل كلمات البحث (ترتيب المصحف). الضغط على النتيجة بيشغّل السورة على آخر محطة سور.
  الفهرس في quran/idx.json (٦٢٨ كيلوبايت، ١٦٧ كيلوبايت مضغوط) وبيتحمّل أول مرة بس عند أول بحث، مش جزء من كاش التطبيق.
  المطابقة: نص مخفّف (من غير تشكيل، أ/إ/آ/ٱ = ا، ى = ي، ة = ه، والهمزة وصور الألف بتتوحّد) عشان «الرحمن» و«العالمين»
  و«الصلاة» تتلاقى مهما كانت الرسم. الكلمات القصيرة (٣ حروف أو أقل) لازم تكون كلمة كاملة.
  نص الآية المعروض في النتيجة هو النص العثماني الأصلي من ملفات quran/NNN.json، مش النص المخفّف.
  قيد معروف: الصوت مش معاه توقيتات آيات، فالضغط على نتيجة بيشغّل السورة من أولها مش من الآية.
- مواقيت الصلاة: كارت في الرئيسية بيعرض الصلاة الجاية والعدّاد، وست مواقيت اليوم (الفجر..العشاء)، والتاريخ الهجري،
  وطريقة الحساب. المصدر واجهة aladhan.com حسب إحداثيات المكان، والنتيجة بتتخزن في localStorage باسم qr-pt
  لليوم والموقع الحالي (ومعاها مواقيت بكرة عشان عدّاد الفجر بعد العشاء). الموقع في qr-loc.
  الضغط على الكارت بيفتح نافذة فيها «استخدم موقعي» (Geolocation) أو اختيار مدينة من ٨ مدن، والافتراضي مكة المكرمة.
  طريقة الحساب بتتحدد بالموقع: أم القرى للسعودية، الهيئة المصرية لمصر، رابطة العالم الإسلامي لغير كده.
  لو الخدمة فشلت أو مفيش نت، الكارت بيختفي ومفيش أي مواقيت مُخترعة.

المرحلة ٥ (ديسمبر ٢٠٢٦): المصحف — صفحات مصحف المدينة
- قسم «المصحف» في الرئيسية بيفتح قارئ كامل الشاشة بيعرض صور صفحات مصحف المدينة النبوية (٦٠٤ صفحة)
  بالشكل المطبوع: إطار السورة والزخرفة وأرقام الآيات.
- المصدر: مشروع SakinaDevGroup/mushaf-madani-cdn — صفحات مرسومة من خطوط مجمع الملك فهد KFGQPC V4
  المنشورة عبر Quranic Universal Library (qul.tarteel.ai)، مقاس ١٠٨٠×٢١٦٠ لكل صفحة، ونسختين جاهزتين:
  light (ورق أبيض وحروف سوداء) و dark (خلفية #0D0F12 وحروف بيضا). التحميل من jsDelivr والاحتياطي
  raw.githubusercontent. الصور ما بتتعدّلش ولا بتتعالج — الوضع الليلي بيستخدم نسخة dark الجاهزة.
- الإسناد جوه القارئ: «صفحات مصحف المدينة النبوية — مجمع الملك فهد لطباعة المصحف الشريف».
- التقليب: سحب لليمين = الصفحة التالية، سحب للشمال = السابقة، بقلب صفحة ثلاثي الأبعاد (rotateY مع
  perspective) بيتتبع الإصبع، وبتكمّل لوحدها لو المسافة/السرعة كفاية، وبترجع مكانها لو السحب قصير.
  فيه ظل بيتغيّر مع الميل والصفحة اللي بعدها بتبان تحتها، وfallback لانزلاق بسيط لو الجهاز مش بيدعم 3D.
- تكبير بإصبعين لحد ٤×، وتحريك الصفحة، ودبل تاتش بيرجّع الحجم الكامل.
- تحميل صفحة صفحة + الصفحة اللي بعدها واللي قبلها في الخلفية، وكاش وقت التشغيل في الـservice worker.
- قص الهامش الفاضي: quran/pagebox.json فيه حدود المحتوى لكل صفحة من الـ٦٠٤ (اتحسبت من الصور نفسها)،
  والقارئ بيعرض المحتوى على أكبر مقاس ممكن — الصورة الأصلية ما اتعدلتش.
- quran/pages.json: خريطة الآية إلى صفحة (٦٠٤ مدخل) + بدايات الأجزاء (٣٠)، للعنوان والجزء وحساب الختمة.
- وضع نصي اختياري من نافذة «انتقل إلى» (زر «عرض نصي»): بيعرض نفس الصفحة بنص تنزيل العثماني على ورقة
  كريمية، والاختيار بيتحفظ في qr-mqm.
- الختمة بقت بالصفحات: qr-kh فيه pg = ٦٠٤ خانة (٠/١)، والتقليب للصفحة اللي بعدها بيسجّل اللي قبلها،
  مع زر ✓ للحساب أو التراجع. الختمة القديمة اللي كانت بالسور بتتحوّل أوتوماتيك لصفحات.
- آخر صفحة مفتوحة في qr-mp، والوضع الليلي/النهاري في qr-mqt. كاش الـservice worker v52.
