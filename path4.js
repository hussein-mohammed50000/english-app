'use strict';
// ===== المسار: A1→C2 بوحدات، كل وحدة بخطين + خريطة مهارات =====
window.PATHV = 2;
const P_APP = { here: 'هنا', speak: 'الكلام', vocab: 'المفردات' };
const PATH_LEVELS = [
{ lv: 'A1', ar: 'مبتدئ', h: 90, units: [
  { id: 'a1_1', n: 'التعارف والتحيات', h: 20,
    learn: 'التحيات، فعل to be، الأرقام، والضمائر.',
    can: 'تعرّف نفسك وتسأل حد عن اسمه وشغله في ٥ جمل من غير ما توقف.',
    st: [['قواعد: to be والضمائر', 15, 'here', 'gram'], ['جمل التعارف في المكتبة', 15, 'here', 'bank'], ['سجّل ٣٠ ثانية: عرّف نفسك', 10, 'speak', '']] },
  { id: 'a1_2', n: 'البيت والعيلة', h: 22,
    learn: 'الملكية (my/his/her)، there is / there are، وأفراد العيلة.',
    can: 'توصف بيتك وعيلتك في ٦ جمل، وتقول فيه إيه في كل أوضة.',
    st: [['قواعد: there is/are والملكية', 15, 'here', 'gram'], ['قراية نص قصير عن بيت', 15, 'here', 'read'], ['سجّل: وصّف بيتك', 10, 'speak', '']] },
  { id: 'a1_3', n: 'الأكل والسوق', h: 24,
    learn: 'المضارع البسيط، some/any، والأسعار.',
    can: 'تطلب أكل وتسأل عن السعر وتفاصل، وتفهم رد البياع.',
    st: [['قواعد: المضارع البسيط + some/any', 15, 'here', 'gram'], ['حوار في المطعم', 15, 'here', 'conv'], ['كلمات الأكل في البنك', 10, 'vocab', 'bank']] },
  { id: 'a1_4', n: 'المواصلات والوقت', h: 24,
    learn: 'الأمر، حروف المكان، والساعة.',
    can: 'تسأل عن الطريق وتفهم الرد، وتقول ميعاد بالساعة.',
    st: [['قواعد: الأمر وحروف المكان', 15, 'here', 'gram'], ['حوار: تاكسي واتجاهات', 15, 'here', 'conv'], ['استماع مقطع قصير', 10, 'here', 'lis']] }
]},
{ lv: 'A2', ar: 'أساسي', h: 110, units: [
  { id: 'a2_1', n: 'الماضي والحكاية', h: 28,
    learn: 'الماضي البسيط، was/were، وروابط الترتيب (then / after).',
    can: 'تحكي عن يومك امبارح بترتيب من غير ما تخلط الأزمنة.',
    st: [['قواعد: الماضي البسيط', 15, 'here', 'gram'], ['قراية قصة قصيرة', 20, 'here', 'read'], ['سجّل: احكي يومك امبارح', 10, 'speak', '']] },
  { id: 'a2_2', n: 'الإيميل القصير', h: 28,
    learn: 'صيغة الإيميل: تحية، طلب مؤدب، خاتمة.',
    can: 'تكتب إيميل ٦٠ كلمة فيه طلب واضح وخاتمة، ومحدش يسألك تقصد إيه.',
    st: [['قواعد: الطلب المؤدب (could/would)', 15, 'here', 'gram'], ['كتابة ٦٠ كلمة', 20, 'here', 'wr'], ['مراجعة أخطاء الكتابة', 10, 'here', 'wr']] },
  { id: 'a2_3', n: 'الدكتور والجسم', h: 27,
    learn: 'have got، should، وأجزاء الجسم والأعراض.',
    can: 'تحجز ميعاد وتوصف عَرَض للدكتور في ٤ جمل مفهومة.',
    st: [['كلمات الصحة في البنك', 15, 'vocab', 'bank'], ['حوار عند الدكتور', 15, 'here', 'conv'], ['سجّل: وصّف عَرَض', 10, 'speak', '']] },
  { id: 'a2_4', n: 'المستقبل والخطط', h: 27,
    learn: 'going to / will، وحروف الوقت (next / tomorrow).',
    can: 'تتكلم عن خططك للويكند وتسأل حد عن خططه وتفهم رده.',
    st: [['قواعد: المستقبل', 15, 'here', 'gram'], ['جمل الخطط في المكتبة', 15, 'here', 'bank'], ['سجّل: خططك بكرة', 10, 'speak', '']] }
]},
{ lv: 'B1', ar: 'متوسط', h: 175, units: [
  { id: 'b1_1', n: 'الرأي البسيط', h: 44,
    learn: 'because / although / so، وتقسيم الكلام لفقرات.',
    can: 'تقول رأيك بسببين وتكتب ١٢٠ كلمة منظمة في ٣ فقرات.',
    st: [['قواعد: روابط السبب والتناقض', 15, 'here', 'gram'], ['قراية نص فيه رأي', 20, 'here', 'read'], ['كتابة ١٢٠ كلمة', 25, 'here', 'wr']] },
  { id: 'b1_2', n: 'الشارع والخدمات', h: 44,
    learn: 'الطلب المؤدب، could / would، وكلمات المعاملات.',
    can: 'تتعامل في محل أو بوسطة أو بنك من غير ما تتلخبط أو تتفق.',
    st: [['حوار: في البنك والبوسطة', 20, 'here', 'conv'], ['كلمات المعاملات في البنك', 15, 'vocab', 'bank'], ['سجّل: اطلب خدمة', 10, 'speak', '']] },
  { id: 'b1_3', n: 'الاستماع اليومي', h: 43,
    learn: 'الوصل بين الكلمات والسرعة الطبيعية.',
    can: 'تفهم مقطع ٣٠ ثانية من غير نص وتجاوب ٣ أسئلة عليه.',
    st: [['استماع من غير نص', 15, 'here', 'lis'], ['نفس المقطع بالنص + شادو', 20, 'here', 'lis'], ['سجّل: أعد ٥ جمل', 10, 'speak', '']] },
  { id: 'b1_4', n: 'الحكاية الطويلة', h: 44,
    learn: 'while / as soon as / by the time، وبناء الحكاية.',
    can: 'تحكي موقف ٢٠٠ كلمة بترتيب زمني واضح وتفاصيل تخلي اللي قدامك يتخيل.',
    st: [['قواعد: روابط الزمن', 15, 'here', 'gram'], ['كتابة ٢٠٠ كلمة', 25, 'here', 'wr'], ['سجّل نفس الحكاية ٦٠ ثانية', 15, 'speak', '']] }
]},
{ lv: 'B2', ar: 'متوسط عالي', h: 350, units: [
  { id: 'u1', n: 'تثبيت الأساس', h: 30,
    learn: 'الأزمنة اللي بتتلخبط (ماضي بسيط / حاضر تام / ماضي تام)، وa / an / the، وحروف الجر.',
    can: 'تكتب إيميل قصير من غير غلطة في أدوات التعريف أو حروف الجر.',
    st: [['قواعد: الأزمنة اللي بتتلخبط', 15, 'here', 'gram'], ['قواعد: a / an / the ومتى تسيبها فاضية', 10, 'here', 'gram'], ['مراجعة الكلمات المستحقة', 10, 'vocab', 'rev'], ['تسجيل ٣٠ ثانية: احكي عن يومك امبارح', 10, 'speak', ''], ['قراية نص B2 + أسئلة الفهم', 15, 'here', 'read']] },
  { id: 'u2', n: 'الحكاية اليومية', h: 35,
    learn: 'روابط الزمن (while / as soon as / by the time) وبناء الحكاية بالتفاصيل.',
    can: 'تحكي أي موقف حصل لك في ٢٠٠ كلمة بترتيب واضح وتفاصيل.',
    st: [['قراية قصة قصيرة B2 وترتيب الأحداث', 20, 'here', 'read'], ['قواعد: روابط الزمن', 15, 'here', 'gram'], ['كتابة ٢٠٠ كلمة: موقف في السوق', 25, 'here', 'wr'], ['كلام: نفس الحكاية ٦٠ ثانية', 15, 'speak', ''], ['مفردات: ١٠ كلمات B2 جديدة', 10, 'vocab', 'bank']] },
  { id: 'u3', n: 'الرأي والجدل', h: 40,
    learn: 'هيكل الرأي (however / whereas / on the other hand) والاختلاف بأدب.',
    can: 'تقول رأيك بسببين وتختلف مع حد بأدب من غير ما تزعل حد.',
    st: [['قواعد: هيكل الرأي والروابط', 15, 'here', 'gram'], ['قراية نص فيه رأيين متعارضين', 20, 'here', 'read'], ['كتابة ٢٠٠ كلمة: رأي وضد-رأي', 25, 'here', 'wr'], ['كلام: ناقش ٩٠ ثانية', 15, 'speak', ''], ['مراجعة', 10, 'vocab', 'rev']] },
  { id: 'u4', n: 'الفروق الدقيقة', h: 40,
    learn: 'الكلمات القريبة، والتخفيف (I think / it seems / a bit)، ومستوى الرسمية.',
    can: 'تفرّق بين كلمتين قريبين وتختار اللي تناسب الموقف مش أي كلمة تشتغل.',
    st: [['مفردات: ١٥ زوج كلمات متشابهة', 20, 'vocab', 'bank'], ['قواعد: التخفيف والتحفّظ', 15, 'here', 'gram'], ['قراية نص أدبي قصير', 20, 'here', 'read'], ['كتابة نفس الفكرة بأسلوبين', 30, 'here', 'wr']] },
  { id: 'u5', n: 'الاستماع السريع', h: 40,
    learn: 'الكلام الطبيعي السريع والوصل بين الكلمات.',
    can: 'تفهم مقطع طبيعي من غير نص وتجاوب أسئلته من أول مرة.',
    st: [['استماع من غير نص + أسئلة', 15, 'here', 'lis'], ['نفس المقطع بالنص + شادو', 20, 'here', 'lis'], ['فيديو حقيقي: ٣ مقاطع', 20, 'here', 'clips'], ['كلام: أعد ٥ جمل', 10, 'speak', '']] },
  { id: 'u6', n: 'الكتابة المقنعة', h: 45,
    learn: 'تنظيم المقال (مقدمة / حجة / ضد-رأي / خلاصة) والروابط المتقدمة.',
    can: 'تكتب ٢٥٠ كلمة مرتبة وتقنع القاري بوجهة نظرك.',
    st: [['قواعد: تنظيم المقال', 15, 'here', 'gram'], ['كتابة ٢٥٠ كلمة', 30, 'here', 'wr'], ['اقرا تصحيحك وركّز على أخطائك', 15, 'here', 'wr'], ['أعد كتابة نفس الموضوع', 25, 'here', 'wr'], ['مراجعة', 10, 'vocab', 'rev']] },
  { id: 'u7', n: 'الكلام التلقائي', h: 45,
    learn: 'النطق (th / v / p) والنبرة والكلام من غير تحضير.',
    can: 'تتكلم ٩٠ ثانية من غير وقفة طويلة ومن غير ما تجهّز الكلام.',
    st: [['كلام: نطق ومقاطع صعبة', 10, 'speak', ''], ['كلام: حوار كامل بصوتك', 15, 'speak', ''], ['شادو ٥ جمل بنفس النبرة', 15, 'here', 'clips'], ['كلام: ٩٠ ثانية من غير تحضير', 15, 'speak', '']] },
  { id: 'u8', n: 'القراية الطويلة', h: 40,
    learn: 'استخراج الفكرة والاستنتاج من نص طويل مش الكلمات بس.',
    can: 'تقرا نص طويل وتلخصه في ٣ جمل وتجاوب أسئلة الاستنتاج.',
    st: [['قراية نص طويل + أسئلة استنتاج', 25, 'here', 'read'], ['لخّص النص في ٣ جمل', 15, 'here', 'wr'], ['قراية نص تاني + أسئلة رأي', 25, 'here', 'read'], ['مفردات: ١٠ كلمات من النصين', 10, 'vocab', 'bank']] },
  { id: 'u9', n: 'ملف الإنجاز', h: 35,
    learn: 'تجمع كل حاجة: مقال بمعايير، تسجيل، وقراية.',
    can: 'تقدم ملف كامل (مقال ٢٥٠ كلمة + تسجيل ٩٠ ثانية + قراية) وتعدي الـcheckpoint.',
    st: [['اكتب مقال ٢٥٠ كلمة بمعايير B2', 40, 'here', 'wr'], ['سجّل ٩٠ ثانية عن موضوع معقد', 15, 'speak', ''], ['اقرا نص B2 طويل وجاوب', 25, 'here', 'read'], ['راجع أخطاء الشهر', 15, 'here', 'wr'], ['checkpoint ١٢ سؤال', 10, 'here', 'cefr']] }
]},
{ lv: 'C1', ar: 'متقدم', h: 350, units: [
  { id: 'c1_1', n: 'الأسلوب والرسمية', h: 88,
    learn: 'التحفّظ في الكلام (hedging)، تحويل الأفعال لأسماء، ومستويات الرسمية.',
    can: 'تكتب تقرير ٣٠٠ كلمة بأسلوب واحد متسق من غير ما تخلط رسمي وعامي.',
    st: [['قواعد: hedging وnominalisation', 20, 'here', 'gram'], ['قراية تقرير طويل', 25, 'here', 'read'], ['كتابة ٣٠٠ كلمة', 30, 'here', 'wr']] },
  { id: 'c1_2', n: 'العرض والمناقشة', h: 88,
    learn: 'تنظيم العرض، الرد على الأسئلة، وinversion وellipsis.',
    can: 'تعمل عرض ١٠ دقايق وترد على أسئلة من غير تحضير.',
    st: [['قواعد: inversion وellipsis', 20, 'here', 'gram'], ['كلام: عرض ٥ دقايق', 20, 'speak', ''], ['كلام: ٩٠ ثانية تلخيص فوري', 15, 'speak', '']] },
  { id: 'c1_3', n: 'النصوص الطويلة', h: 87,
    learn: 'تحليل الحجة في النصوص الأدبية والأكاديمية.',
    can: 'تلخص نص أدبي في ٣ جمل وتشرح المقصود مش الحرفي.',
    st: [['قراية نص أدبي', 30, 'here', 'read'], ['كتابة تلخيص ٣ جمل', 15, 'here', 'wr'], ['مفردات: فروق دقيقة', 20, 'vocab', 'bank']] },
  { id: 'c1_4', n: 'إعادة الصياغة', h: 87,
    learn: 'الترادف والأسلوب: تقول نفس المعنى بكلمات أقل وأوضح.',
    can: 'تعيد صياغة فكرة صعبة ببساطة من غير ما تغيّر معناها.',
    st: [['كلام: أعد صياغة ٥ أفكار', 20, 'speak', ''], ['كتابة: نفس الفكرة مرتين', 30, 'here', 'wr'], ['مراجعة', 15, 'vocab', 'rev']] }
]},
{ lv: 'C2', ar: 'إتقان', h: 500, units: [
  { id: 'c2_1', n: 'التلاعب اللفظي', h: 125,
    learn: 'التعبيرات الاصطلاحية، السخرية، والفروق الأسلوبية الدقيقة.',
    can: 'تفهم نكتة أو سخرية في محادثة وتعرف ليه مضحكة.',
    st: [['مفردات: تعبيرات نادرة', 25, 'vocab', 'bank'], ['قراية نص فيه سخرية', 30, 'here', 'read'], ['كلام: علّق بسخرية خفيفة', 15, 'speak', '']] },
  { id: 'c2_2', n: 'الأكاديمي والأدبي', h: 125,
    learn: 'بناء الحجة على مستوى النص كله والأسلوب الشخصي.',
    can: 'تكتب ٣٥٠ كلمة بأسلوب شخصي واضح وبناء حجة متماسك.',
    st: [['قواعد: بناء الحجة', 20, 'here', 'gram'], ['كتابة ٣٥٠ كلمة', 40, 'here', 'wr'], ['مراجعة وتحرير النص', 20, 'here', 'wr']] },
  { id: 'c2_3', n: 'أي محتوى وأي لهجة', h: 125,
    learn: 'اللهجات، السرعة، والإشارات الثقافية.',
    can: 'تسمع محاضرة أو نقاش سريع وتلخصه في ٣ جمل.',
    st: [['استماع محاضرة سريعة', 25, 'here', 'lis'], ['فيديو حقيقي بلهجة مختلفة', 25, 'here', 'clips'], ['كلام: لخّص في ٣ جمل', 15, 'speak', '']] },
  { id: 'c2_4', n: 'الإتقان والتحرير', h: 125,
    learn: 'اقتصاد الكلمات والتحكم في النبرة.',
    can: 'تحرر نص ٣٠٠ كلمة وتشيل كل حشو من غير ما تخسر معنى.',
    st: [['تحرير نص طويل', 30, 'here', 'wr'], ['قراية نص فلسفي قصير', 30, 'here', 'read'], ['كلام: ٩٠ ثانية بأسلوب واحد', 20, 'speak', '']] }
]}
];

// ===== التشخيص: ٦ مهارات =====
const P_SKILLS = [['lis', 'استماع'], ['read', 'قراية'], ['gram', 'جرامر'], ['voc', 'مفردات'], ['wr', 'كتابة'], ['spk', 'كلام']];
const P_REPAIR = {
  lis: { n: 'إصلاح: استماع B1', h: 20, lv: 'B1', learn: 'الوصل بين الكلمات والسرعة الطبيعية.', can: 'تفهم مقطع ٣٠ ثانية من غير نص وتجاوب ٣ أسئلة.',
    st: [['استماع من غير نص', 15, 'here', 'lis'], ['نفس المقطع بالنص + شادو', 20, 'here', 'lis'], ['سجّل: أعد ٥ جمل', 10, 'speak', '']] },
  read: { n: 'إصلاح: قراية B1', h: 20, lv: 'B1', learn: 'الفكرة الرئيسية والاستنتاج في نص قصير.', can: 'تقرا نص صفحة وتلخصه في ٣ جمل.',
    st: [['قراية نص B1 + أسئلة', 20, 'here', 'read'], ['لخّص في ٣ جمل', 15, 'here', 'wr'], ['مفردات من النص', 10, 'vocab', 'bank']] },
  gram: { n: 'إصلاح: جرامر B1', h: 20, lv: 'B1', learn: 'الأزمنة والروابط وأدوات التعريف اللي بتغلط فيها.', can: 'تكتب ٥ جمل من غير غلطة زمن أو أداة أو رابط.',
    st: [['قواعد: الأزمنة', 15, 'here', 'gram'], ['قواعد: أدوات التعريف', 10, 'here', 'gram'], ['كتابة ٥ جمل وتصحيحها', 15, 'here', 'wr']] },
  wr: { n: 'إصلاح: كتابة B1', h: 20, lv: 'B1', learn: 'الفقرة المنظمة والروابط الأساسية.', can: 'تكتب ١٢٠ كلمة في ٣ فقرات برأي وسببين.',
    st: [['قواعد: الفقرة والروابط', 15, 'here', 'gram'], ['كتابة ١٢٠ كلمة', 25, 'here', 'wr'], ['راجع أخطاءك', 10, 'here', 'wr']] },
  spk: { n: 'إصلاح: كلام A2/B1', h: 15, lv: 'A2', learn: 'النطق الواضح والكلام من غير وقف طويل.', can: 'تتكلم ٦٠ ثانية عن يومك من غير وقف طويل.',
    st: [['كلام: نطق ومقاطع صعبة', 10, 'speak', ''], ['كلام: ٦٠ ثانية عن يومك', 15, 'speak', ''], ['شادو ٥ جمل', 15, 'here', 'clips']] },
  voc: { n: 'إصلاح: بنك كلمات A2/B1', h: 15, lv: 'A2', learn: 'الكلمات الأساسية اللي بتنساها.', can: 'تستخدم ٢٠ كلمة أساسية في جمل من غير ما تنساهم.',
    st: [['مفردات: ٢٠ كلمة أساسية', 15, 'vocab', 'bank'], ['مراجعة', 15, 'vocab', 'rev'], ['استخدمهم في ٥ جمل', 10, 'here', 'wr']] }
};
const PD_RD = {
  t: 'The shop that closed too early',
  x: ['Sami has run a small shop in a side street for years. Two years ago he opened a second one on the main road and felt he was finally growing. For the first two months the takings were better than he had expected, and then they began to slide, slowly.',
    'What happened was not that people stopped buying. The rents on the main road had gone up, so he was paying double, and he started closing early so he could get home before the traffic. The decision that looked like saving money was the very thing that was losing him his evening customers.',
    'Sami was not foolish; he was simply looking at the number in front of him each day instead of the whole picture. Once he wrote everything down on paper — the rent, the transport, the takings hour by hour — it turned out that the last hour of the day was his best hour. He went back to closing late, and within two months he was earning what he used to, in a bigger shop.'],
  q: [
    { q: 'إيه اللي خلّى مبيعات المحل الجديد تنزل؟', a: ['الناس بطلت تشتري', 'الإيجار العالي وقرار القفل بدري', 'الشارع الرئيسي فاضي'], c: 1 },
    { q: 'قرار «يقفل بدري» كان شكله إيه؟', a: ['غلط واضح', 'توفير', 'مش مهم'], c: 1 },
    { q: 'الكاتب شايف سمير إيه؟', a: ['غبي', 'مش منظّم في حسابه بس شاطر في شغله', 'مش بيهتم'], c: 1 },
    { q: 'إيه اللي غيّر النتيجة؟', a: ['كتب كل حاجة على ورق', 'زود الأسعار', 'غيّر المحل'], c: 0 },
    { q: 'أحسن ساعة في اليوم طلعت إمتى؟', a: ['الصبح', 'آخر النهار', 'الضهر'], c: 1 },
    { q: 'إيه الفكرة اللي الكاتب عايز توصلك؟', a: ['الشغل الصغير أحسن', 'الرقم اليومي ممكن يخبّي الصورة الكبيرة', 'الشارع الرئيسي وحش'], c: 1 }
  ]
};
const PD_GR = { q: [
  { q: 'I ___ in Alexandria since 2019.', a: ['live', 'have lived', 'lived'], c: 1 },
  { q: 'She ___ dinner when I called.', a: ['cooks', 'was cooking', 'has cooked'], c: 1 },
  { q: 'There is ___ apple on the table.', a: ['a', 'an', 'the'], c: 1 },
  { q: 'We arrived ___ the airport at six.', a: ['at', 'in', 'on'], c: 0 },
  { q: 'If it rains, we ___ at home.', a: ['stay', 'will stay', 'stayed'], c: 1 },
  { q: 'He is the man ___ car was stolen.', a: ['who', 'whose', 'which'], c: 1 }
]};
const PD_VC = { q: [
  { q: 'I need to ___ money for the trip.', a: ['save up', 'save out', 'save off'], c: 0 },
  { q: 'The shop was ___ so we went back later.', a: ['closed down', 'closed up', 'closed off'], c: 0 },
  { q: 'Can you ___ me a favour?', a: ['make', 'do', 'give'], c: 1 },
  { q: 'It was ___ cold that we stayed in.', a: ['so', 'such', 'very'], c: 0 },
  { q: 'He ___ up smoking last year.', a: ['gave', 'took', 'put'], c: 0 },
  { q: 'We ran ___ petrol on the ring road.', a: ['out of', 'off', 'over'], c: 0 }
]};
const PD_LS = { x: ['The chemist on the corner closes at nine on weekdays, but on Fridays it shuts at five. If you need a prescription after that, the hospital pharmacy is open all night.',
  'Take the second street on the left, and the pharmacy is the blue door next to the bakery.'],
  q: [
    { q: 'الكميا بتقفل الساعة كام في أيام الأسبوع؟', a: ['٥', '٩', '١٢'], c: 1 },
    { q: 'يوم الجمعة بتقفل امتى؟', a: ['٥', '٩', '٧'], c: 0 },
    { q: 'الصيدلية فين؟', a: ['أول شارع يمين', 'تاني شارع شمال جنب الفرن', 'جنب المستشفى'], c: 1 }
  ]};
const PD_WR = { p: 'اكتب ٢٥٠ كلمة: «هل السوشيال ميديا خلّت الناس أقل صبر؟» — مقدمة، حجة، ضد-رأي، خلاصة.' };
const PD_SP = { p: 'سجّل ٦٠ ثانية في تطبيق الكلام: احكي عن قرار أخدته وندمت عليه، من غير ما تجهّز الكلام.' };

// ===== helpers =====
function pState() { S.path = S.path || {}; const P = S.path; P.min = P.min || 0; P.u = P.u || {}; P.dg = P.dg || { st: 'intro', ans: {}, words: 0, sp: false }; return P; }
function pU(id) { const P = pState(); P.u[id] = P.u[id] || { m: 0, s: {} }; return P.u[id]; }
function pAll() { const o = []; PATH_LEVELS.forEach(L => L.units.forEach(u => o.push(Object.assign({ lv: L.lv, ar: L.ar }, u)))); return o; }
function pUnit(id) { return pAll().filter(u => u.id === id)[0] || null; }
function pLevel(lv) { return PATH_LEVELS.filter(L => L.lv === lv)[0]; }
const pB2 = () => pLevel('B2');
function pHours() { return Math.round((pState().min / 60) * 10) / 10; }
function pBar(pct) { return `<div class="pbar"><div style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>`; }
function pEst() { const left = Math.max(0, pB2().h - pHours()); const m = Math.round(left / (0.5 * 6 * 4.3)); return m > 0 ? 'فاضل ~' + m + ' شهر على ٣٠ دقيقة × ٦ أيام' : 'خلصت ساعات B2'; }
function pRepairs() { const P = pState(); if (P.dg.st !== 'done' || !P.map) return []; return P_SKILLS.filter(([k]) => P.map[k] && !P.map[k].strong).map(([k]) => Object.assign({ id: 'fix_' + k, skill: k }, P_REPAIR[k])); }
function pCurUnit() {
  const P = pState(); if (P.dg.st !== 'done') return null;
  const b2 = pB2().units, started = b2.slice(Math.max(0, (P.start || 1) - 1));
  return started.filter(u => (P.u[u.id] || {}).m < u.h * 60)[0] || b2[b2.length - 1];
}
function pSkillRows() {
  const P = pState(); if (!P.map) return '';
  return P_SKILLS.map(([k, n]) => { const m = P.map[k]; return `<div class="row"><b>${n}</b><span class="chip">${m.s} من ${m.t} · ${m.strong ? 'قوي' : 'ضعيف'}</span></div>`; }).join('');
}

// ===== views =====
function vPath() {
  const P = pState(), done = P.dg.st === 'done';
  const cur = pCurUnit(), reps = pRepairs();
  const head = `<div class="hero"><div class="mut">المسار · B2</div>
    <div class="big">${done ? 'إنت في ' + (cur ? cur.n : 'B2') : 'ابدأ بتشخيص الأسبوع الأول'}</div>
    <div class="mut">${pHours()} من ${pB2().h} ساعة · ${Math.round(pHours() / pB2().h * 100)}%</div>${pBar(pHours() / pB2().h * 100)}
    <div class="mut">${pEst()}</div>
    <div class="chips"><button class="btn" data-pact="pday">خطة النهاردة (٣٠ دقيقة)</button></div></div>`;
  const diag = done ? pMapCard() : pDiag();
  const rep = reps.length ? `<div class="mut" style="margin:12px 4px 6px">وحدات إصلاح من مستواك السابق (${reps.length})</div>` +
    reps.map(r => pUnitCard(r, r.lv, false, true)).join('') : '';
  const levels = PATH_LEVELS.map(L => {
    const isMine = L.lv === 'B2';
    return `<div class="mut" style="margin:14px 4px 6px">${L.lv} · ${L.ar} — ${L.h} ساعة · ${L.units.length} وحدات${isMine ? ' · مستواك' : ''}</div>` +
      L.units.map(u => pUnitCard(Object.assign({ lv: L.lv }, u), L.lv, isMine && cur && cur.id === u.id, false)).join('');
  }).join('');
  return head + diag + rep + levels;
}

function pUnitCard(u, lv, isCur, isFix) {
  const st = pU(u.id), up = Math.min(100, Math.round((st.m / (u.h * 60)) * 100)), open = pState().open === u.id;
  return `<div class="card${isCur ? ' cur' : ''}">
    <div class="row"><b>${esc(u.n)}</b><span class="chip">${lv} · ${u.h} ساعة</span></div>
    <div class="mut"><b>هتتعلم إيه:</b> ${esc(u.learn || '')}</div>
    <div class="mut"><b>بعد الوحدة دي هتقدر:</b> ${esc(u.can || '')}</div>
    ${pBar(up)}<div class="mut">${Math.round(st.m / 60 * 10) / 10} من ${u.h} ساعة · ${up}%${isCur ? ' · إنت هنا' : ''}</div>
    <div class="chips"><button class="btn sec" data-pact="popen" data-id="${u.id}">${open ? 'اقفل' : 'افتح الوحدة'}</button></div>
    ${open ? pSteps(u) : ''}</div>`;
}

function pSteps(u) {
  const st = pU(u.id);
  const rows = (u.st || []).map((s, i) => {
    const d = !!st.s[i];
    return `<div class="pst${d ? ' done' : ''}">
      <div class="row"><b>${d ? '✓ ' : ''}${esc(s[0])}</b><span class="chip">${s[1]} د</span></div>
      <div class="mut">${P_APP[s[2]] || 'هنا'}</div>
      <div class="chips">${s[3] ? `<button class="btn sec" data-act="tab" data-id="${s[3]}">افتح</button>` : ''}
      <button class="btn${d ? ' sec' : ''}" data-pact="pdone" data-id="${u.id}" data-i="${i}">${d ? 'شيل علامة الإتمام' : 'خلصتها (' + s[1] + ' د)'}</button></div></div>`;
  }).join('');
  return rows;
}

function pMapCard() {
  const P = pState(), reps = pRepairs();
  return `<div class="card"><div class="row"><b>خريطة مهاراتك</b><span class="chip">${P.start ? 'تبدأ من الوحدة ' + P.start : ''}</span></div>
    ${pSkillRows()}
    ${reps.length ? '<div class="note">ضعيف: ' + reps.map(r => esc(r.n.replace('إصلاح: ', ''))).join(' · ') + ' — اتعملوا وحدات إصلاح فوق.</div>' : '<div class="note">مفيش مهارة ضعيفة. المسار من أول B2.</div>'}
    <div class="chips"><button class="btn sec" data-pact="preset">أعد التشخيص</button></div></div>`;
}

function pDiag() {
  const P = pState(), d = P.dg;
  if (d.st === 'intro') return `<div class="card"><div class="row"><b>تشخيص الأسبوع الأول</b><span class="chip">~٤٥ دقيقة</span></div>
    <div class="mut">٦ مهارات: استماع، قراية، جرامر، كتابة، كلام، مفردات. كل مهارة بتطلع قوية أو ضعيفة، وأي مهارة ضعيفة بتتحول لوحدة إصلاح في المسار.</div>
    <div class="chips"><button class="btn" data-pact="pds">ابدأ التشخيص</button></div></div>`;
  const idx = P_SKILLS.findIndex(([k]) => k === d.st);
  const head = `<div class="mut" style="margin:0 4px 6px">مهارة ${idx + 1} من ٦ · ${P_SKILLS[idx][1]}</div>`;
  if (d.st === 'read' || d.st === 'gram' || d.st === 'voc') {
    const set = d.st === 'read' ? PD_RD : d.st === 'gram' ? PD_GR : PD_VC;
    const ans = d.ans[d.st] || {};
    const qs = set.q.map((q, i) => `<div class="pst"><div class="mut">${i + 1}. ${esc(q.q)}</div>
      <div class="chips">${q.a.map((o, j) => `<button class="btn sec${ans[i] === j ? ' on' : ''}" data-pact="pda" data-s="${d.st}" data-i="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('');
    const intro = d.st === 'read' ? `<div class="big">${esc(PD_RD.t)}</div><div class="rdtext">${PD_RD.x.map(p => '<p class="en">' + esc(p) + '</p>').join('')}</div>` : '';
    const n = Object.keys(ans).length;
    return head + `<div class="card">${intro}${qs}
      <div class="chips"><button class="btn" data-pact="pnext">التالي</button><span class="chip">${n} من ${set.q.length}</span></div></div>`;
  }
  if (d.st === 'lis') {
    const ans = d.ans.lis || {};
    const qs = PD_LS.q.map((q, i) => `<div class="pst"><div class="mut">${i + 1}. ${esc(q.q)}</div>
      <div class="chips">${q.a.map((o, j) => `<button class="btn sec${ans[i] === j ? ' on' : ''}" data-pact="pda" data-s="lis" data-i="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('');
    return head + `<div class="card"><div class="mut">هتسمع جملتين مرة واحدة. اسمعهم وبعدين جاوب.</div>
      <div class="chips"><button class="btn" data-pact="pplay">شغّل الجملتين</button></div>${qs}
      <div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>`;
  }
  if (d.st === 'wr') return head + `<div class="card"><div class="mut">${esc(PD_WR.p)}</div>
    <form id="pWForm"><textarea name="tx" rows="8" class="ta" placeholder="اكتب هنا بالإنجليزي...">${esc(d.tx || '')}</textarea>
    <div class="chips"><button class="btn" type="submit">احسب وسجّل</button></div></form>
    ${d.words !== undefined ? '<div class="note">اتسجل: ' + d.words + ' كلمة' + (d.words < 50 ? ' — قليل، بس ممكن تكمل' : '') + '</div>' : ''}
    <div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>`;
  if (d.st === 'spk') return head + `<div class="card"><div class="mut">${esc(PD_SP.p)}</div>
    <div class="chips"><button class="btn" data-pact="psp">سجلت الـ٦٠ ثانية</button><button class="btn sec" data-pact="pnext">مش هسجل دلوقتي</button></div></div>`;
  return '';
}

// ===== actions =====
function pFinishDiag() {
  const P = pState(), d = P.dg;
  const cnt = (set, ans) => set.q.filter((q, i) => (ans || {})[i] === q.c).length;
  const r = cnt(PD_RD, d.ans.read), g = cnt(PD_GR, d.ans.gram), v = cnt(PD_VC, d.ans.voc), l = cnt(PD_LS, d.ans.lis);
  const tx = d.tx || '', words = d.words || 0;
  const paras = tx.split(/\n\s*\n/).filter(x => x.trim().length > 30).length;
  const links = (tx.toLowerCase().match(/\b(however|whereas|moreover|therefore|on the other hand|in conclusion|although|despite|as a result|in fact)\b/g) || []).length;
  const wS = (words >= 200 ? 1 : 0) + (paras >= 4 ? 1 : 0) + (links >= 5 ? 1 : 0);
  const map = {
    read: { s: r, t: PD_RD.q.length }, gram: { s: g, t: PD_GR.q.length }, voc: { s: v, t: PD_VC.q.length },
    lis: { s: l, t: PD_LS.q.length }, wr: { s: wS, t: 3 }, spk: { s: d.sp ? 1 : 0, t: 1 }
  };
  Object.keys(map).forEach(k => map[k].strong = map[k].s / map[k].t >= 0.7);
  P.map = map;
  P.start = (r >= 5 && words >= 200) ? 3 : (r >= 4 || words >= 180) ? 2 : 1;
  d.st = 'done';
  save();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pact]'); if (!b) return;
  const a = b.dataset.pact, P = pState();
  if (a === 'pday') { goTab('day'); return; }
  if (a === 'popen') { P.open = P.open === b.dataset.id ? null : b.dataset.id; save(); render(); return; }
  if (a === 'pdone') {
    const u = pUnit(b.dataset.id), st = pU(b.dataset.id), i = +b.dataset.i, m = (u.st[i] || [])[1] || 10;
    if (st.s[i]) { st.s[i] = 0; st.m = Math.max(0, st.m - m); P.min = Math.max(0, P.min - m); }
    else { st.s[i] = 1; st.m += m; P.min += m; }
    save(); render(); return;
  }
  if (a === 'pds') { P.dg.st = P_SKILLS[0][0]; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'pda') {
    const sk = b.dataset.s; P.dg.ans[sk] = P.dg.ans[sk] || {};
    P.dg.ans[sk][+b.dataset.i] = +b.dataset.j; save(); render(); return;
  }
  if (a === 'pnext') {
    const i = P_SKILLS.findIndex(([k]) => k === P.dg.st);
    if (i >= P_SKILLS.length - 1) { pFinishDiag(); }
    else { P.dg.st = P_SKILLS[i + 1][0]; save(); }
    render(); window.scrollTo(0, 0); return;
  }
  if (a === 'pplay') {
    try {
      const u = new SpeechSynthesisUtterance(PD_LS.x.join(' '));
      u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (x) { }
    return;
  }
  if (a === 'psp') { P.dg.sp = true; pFinishDiag(); render(); window.scrollTo(0, 0); return; }
  if (a === 'preset') { S.path = null; save(); render(); window.scrollTo(0, 0); return; }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'pWForm') return;
  e.preventDefault();
  const P = pState(), tx = (e.target.tx.value || '').trim();
  P.dg.tx = tx; P.dg.words = tx ? tx.split(/\s+/).filter(Boolean).length : 0;
  save(); render(); return;
});
const P_CSS = `<style>
.pst{border-top:1px solid var(--line);padding:10px 0}
.pst.done{opacity:.75}
.pst .row{display:flex;justify-content:space-between;gap:8px;align-items:center}
.card.cur{border-color:#2dd4a7;box-shadow:0 0 0 1px #2dd4a755 inset}
.ta{min-height:150px;margin-top:8px}
.btn.on{outline:2px solid #2dd4a7}
</style>`;
if (!document.getElementById('pCss')) { const w = document.createElement('div'); w.id = 'pCss'; w.innerHTML = P_CSS; document.head.appendChild(w.firstChild); }
