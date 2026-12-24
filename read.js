// نصوص القراية: ٤ نصوص لكل مستوى
window.READ = [
{ id: 'r_water', lv: 'A2', t: 'The day the water stopped', min: 3,
  text: "Last Tuesday the water stopped at nine in the morning. I was in the bathroom with soap on my face, so I was the first to know.\n\nAt first I thought it was only our building. My neighbour said his taps were dry too. We stood in the street and looked at each other like people waiting for a bus that never comes.\n\nThe shop on the corner sold all its big bottles in twenty minutes. I bought two small ones and felt stupid carrying them home.\n\nAround four in the afternoon a man from the water company came. He said a pipe under the main road was broken and they were fixing it. He said it would be back by night. It came back at eleven, when everyone was asleep.\n\nThe next morning my neighbour knocked on my door with a big bottle of water. He said, keep it for the next time. I laughed, but I put it in the kitchen and I still have it.",
  ar: 'يوم ما المية قطعت: الراجل بيحكي من الصبح لحد ما رجعت بالليل، والجار جابله أزازة مية احتياطي.',
  gl: [['taps', 'الحنفيات'], ['pipe', 'ماسورة'], ['dry', 'ناشف (مفيش مية)'], ['felt stupid', 'حسيت إني غبي'], ['for the next time', 'للمرة الجاية']],
  q: [
    { q: 'Why did he know about the water first?', o: ['He was in the bathroom', 'His neighbour told him', 'He worked for the water company', 'He was in the street'], a: 0 },
    { q: 'How long was the water off?', o: ['About two hours', 'From nine in the morning to eleven at night', 'All week', 'From morning to four in the afternoon'], a: 1 },
    { q: 'What was the reason?', o: ['The city had no water', 'A broken pipe under the main road', 'The building was too old', 'The shop used all the water'], a: 1 },
    { q: 'What did the neighbour give him?', o: ['Soap', 'A bottle of water', 'A bus ticket', 'Nothing'], a: 1 }
  ] },
{ id: 'r_wedding', lv: 'B1', t: 'My cousin\'s wedding', min: 4,
  text: "My cousin got married in October, and because I am the only one in the family with a car, I became the person who drives everybody everywhere.\n\nThe wedding was in a hall on the other side of the city. My mother asked me to leave at six. I left at six, but I had to go back twice: once for her shoes, and once for the gift that was still on the kitchen table.\n\nWe arrived late, which in my family is normal. Nobody said anything. The music was so loud that I could feel it in my chest. My aunt cried for ten minutes and then danced for two hours.\n\nWhat I remember most is not the wedding. It is the drive home at two in the morning, with four sleeping relatives in the car and the radio playing something old and quiet. My uncle woke up near our street and said, you drive like your father. He said it in a good way. I think.",
  ar: 'فرح ابن عمه: هو اللي سايق الكل، اتأخروا، واللي فاكره أكتر هو رجوع البيت بالفجر مش الفرح نفسه.',
  gl: [['hall', 'قاعة'], ['gift', 'هدية'], ['in my family is normal', 'عادي عندنا في العيلة'], ['like your father', 'زي أبوك'], ['in a good way', 'بمعنى كويس']],
  q: [
    { q: 'Why was he the driver?', o: ['He likes driving', 'He was the only one with a car', 'He lives near the hall', 'The family asked a friend'], a: 1 },
    { q: 'Why were they late?', o: ['The car broke down', 'He left late on purpose', 'He went back home twice', 'The hall was far and the road was closed'], a: 2 },
    { q: 'What does he remember most?', o: ['The music', 'His aunt dancing', 'The drive home at night', 'The gift'], a: 2 },
    { q: 'What did his uncle mean by "you drive like your father"?', o: ['He drives badly', 'He drives well, like his father', 'His father taught him', 'He drives too fast'], a: 1 }
  ] },
{ id: 'r_flat', lv: 'B1', t: 'The ceiling that leaked', min: 4,
  text: "For two weeks there was a brown mark on my ceiling that got bigger every day. I told the landlord. He said it was nothing, and that the building was old and I should not worry.\n\nI worried. I put a bucket under it and emptied the bucket every morning before work. Then one night the mark turned into a drop, and the drop turned into a small river that ran down the wall and stopped exactly on my bed.\n\nI called the landlord again, this time at midnight. He came the next morning with a plumber who did not say a word for an hour. They opened the ceiling, found a pipe that had been leaking slowly for years, and fixed it in the afternoon.\n\nWhen they finished, the plumber looked at me and said the only sentence I remember from that week: water always finds the cheapest way down. I paid for a new paint job myself. The landlord paid for the pipe. I think that was fair, but I still count the days when I hear a drop at night.",
  ar: 'بقعة على السقف بقت مية بتنزل على السرير، والساكن اتصل بصاحب الشقة لحد ما صلّحوا الماسورة.',
  gl: [['ceiling', 'سقف'], ['landlord', 'صاحب الشقة'], ['bucket', 'سطل'], ['plumber', 'سباك'], ['fair', 'عدل']],
  q: [
    { q: 'What was the landlord\'s first answer?', o: ['He came immediately', 'He said it was nothing', 'He sent a plumber', 'He refused to answer'], a: 1 },
    { q: 'What happened one night?', o: ['The ceiling fell down', 'Water reached his bed', 'The landlord came', 'He moved out'], a: 1 },
    { q: 'What was the real problem?', o: ['A broken window', 'A pipe leaking slowly for years', 'The neighbours above', 'Old paint'], a: 1 },
    { q: 'Who paid for what?', o: ['The landlord paid for everything', 'He paid for the paint and the landlord for the pipe', 'Nobody paid', 'The plumber paid'], a: 1 }
  ] },
{ id: 'r_neighbour', lv: 'B2', t: 'The neighbour who never sleeps', min: 5,
  text: "The man who lives above me moves furniture at two in the morning. Not every night, and never for long, but often enough that I have started to think of him as part of the building\'s weather.\n\nFor months I imagined the conversation I would have with him. In my head it was calm and slightly funny: I would explain, he would apologise, we would laugh about it and become the kind of neighbours who say good morning.\n\nWhat actually happened is that I met him in the lift one morning while I was carrying three bags of shopping. He held the door, asked if I needed help, and then said, in a voice that was almost shy, that he was sorry about the noise. He works nights, he explained. He comes home at one, cooks, and moves the sofa so his mother can sit near the window when she wakes up. She cannot walk well, and the window is the only thing she likes about the flat.\n\nI had spent months preparing a speech. I said, it\'s fine, honestly. And it is fine. Now when I hear the sound at two in the morning, I think about an old woman watching the street, and I go back to sleep.",
  ar: 'جار فوقه بيحرك عفش بالليل: الراوي كان مجهز كلام كتير، ولما عرف السبب (أمه العيانة عايزة تقعد جنب الشباك) الموضوع بقى عادي.',
  gl: [['moves furniture', 'بيحرك عفش'], ['part of the weather', 'زي حاجة طبيعية بتحصل كل شوية'], ['in the lift', 'في الأسانسير'], ['shy', 'خجول'], ['preparing a speech', 'مجهز كلام']],
  q: [
    { q: 'What does the neighbour do at night?', o: ['He plays music', 'He moves furniture', 'He cooks loudly', 'He argues with his mother'], a: 1 },
    { q: 'What had the writer planned?', o: ['To move out', 'To complain to the building manager', 'A calm conversation with the neighbour', 'To call the police'], a: 2 },
    { q: 'Why does the neighbour move the sofa?', o: ['He likes the arrangement', 'So his mother can sit near the window', 'To clean the floor', 'Because the room is small'], a: 1 },
    { q: 'How does the writer feel at the end?', o: ['Still angry', 'He understands and sleeps again', 'He complains to the landlord', 'He moves to another flat'], a: 1 }
  ] },
{ id: 'r_delivery', lv: 'B2', t: 'The month I stopped ordering food', min: 5,
  text: "I did not decide to stop. I just looked at my phone one evening, counted the delivery orders from the last thirty days, and felt something close to embarrassment.\n\nThe first week was easy, mostly because I was angry with myself. I cooked rice, eggs, and a tomato salad for six days and told everyone who would listen that I had discovered cooking. The second week was harder. Cooking after a long day is not difficult in the way that work is difficult; it is difficult in a quieter way. You have to decide, cut, wait, and clean, and nobody thanks you.\n\nWhat surprised me was not the money, although I saved more than I expected. It was the evenings. When food arrived in twenty minutes, the evening was something I had to fill. When I cooked, the evening was already full.\n\nI still order food. Twice a month, on Fridays, and I enjoy it more than I ever did when it was four times a week. The strange thing about stopping something for a while is that you find out whether you actually wanted it, or whether you just wanted the evening to be somebody else\'s problem.",
  ar: 'شهر بطل يطلب أكل: الفلوس كانت أقل حاجة اتغيرت، أكتر حاجة كانت الإحساس إن الليل بقى مليان.',
  gl: [['delivery orders', 'طلبات الدليفري'], ['embarrassment', 'إحراج'], ['quieter way', 'بطريقة أهدى'], ['fill the evening', 'يملأ الليل'], ['somebody else\'s problem', 'مشكلة حد تاني']],
  q: [
    { q: 'Why did he stop ordering food?', o: ['He lost his job', 'He counted his orders and felt embarrassed', 'His phone broke', 'A friend asked him to'], a: 1 },
    { q: 'How does he describe cooking after work?', o: ['Impossible', 'Hard in a quiet way: decide, cut, wait, clean', 'Easier than work', 'Fun every day'], a: 1 },
    { q: 'What surprised him most?', o: ['The money he saved', 'The weight he lost', 'How full his evenings felt', 'The taste of the food'], a: 2 },
    { q: 'What is he doing now?', o: ['Ordering four times a week', 'Never ordering again', 'Ordering twice a month and enjoying it', 'Cooking for friends'], a: 2 }
  ] },
{ id: 'r_train', lv: 'B2', t: 'The train that changed my mind', min: 5,
  text: "I used to think that people who talk to strangers on trains were, at best, lonely and, at worst, a problem.\n\nLast month I took the early train to see my family. The seat next to me was empty until the last minute, when a woman in her sixties sat down with a bag of oranges and asked me, without any introduction, whether I was going home or running away.\n\nI gave a short answer, the kind that closes a door politely. She did not notice the door. She told me about her son who lives in another country, about the oranges from her garden, and about the year she spent learning to drive at fifty-two because her husband had died and she refused to ask anyone for lifts.\n\nSomewhere in the middle of the journey I stopped waiting for the conversation to end and started listening. When she got off, she gave me two oranges and said, talk to people, it makes the trip shorter.\n\nI ate one orange and looked out of the window. I still do not talk to strangers on trains. But I no longer think they are a problem, and I have started to notice how many doors I close without knowing what is behind them.",
  ar: 'ست كبيرة قعدت جنبه في القطر وحكيتله حياتها، وغيّرت فكرته عن الكلام مع الغرب.',
  gl: [['at best', 'في أحسن الأحوال'], ['closes a door politely', 'يقفل الموضوع بأدب'], ['lifts', 'توصيل بالعربية'], ['got off', 'نزل من القطر'], ['behind them', 'وراها']],
  q: [
    { q: 'What did he use to think about people who talk to strangers?', o: ['They are kind', 'They are lonely or a problem', 'They are bored', 'They are tourists'], a: 1 },
    { q: 'What did the woman ask him first?', o: ['His name', 'If he was going home or running away', 'Where he works', 'If he wanted an orange'], a: 1 },
    { q: 'Why did she learn to drive at fifty-two?', o: ['She loves cars', 'Her husband had died and she did not want to ask for lifts', 'Her son asked her to', 'She moved to another city'], a: 1 },
    { q: 'What changed for him?', o: ['He now talks to everyone on trains', 'He stopped taking the train', 'He notices the doors he closes', 'He bought a car'], a: 2 }
  ] },
{ id: 'r_fiveam', lv: 'C1', t: 'What the city sounds like at five', min: 6,
  text: "There is a version of this city that exists only between four and six in the morning, and almost nobody who lives here has met it.\n\nAt four, it is the cats. Not the thin, nervous cats of the afternoon, but a heavier, more confident kind that walk in the middle of the road as if they own it, which, at that hour, they do. Then come the street cleaners, who work in pairs and talk the whole time, not because the work needs talking but because the street is too quiet otherwise.\n\nBy five the bakeries have opened, and the smell reaches the third floor, which is how I know it is time to stop pretending to sleep. The first buses arrive empty and leave with two or three people who sit apart from each other, all looking at their phones with the particular calm of people who are awake before the argument of the day begins.\n\nI started waking early by accident, and I have kept doing it on purpose. Not because I am disciplined, and not because I have discovered some secret about productivity. It is simpler than that: for about an hour, the city is not asking anything of me. By seven it will want everything, and it will get it. But at five, I am only a man in a window, and the street below is only a street.",
  ar: 'المدينة بين ٤ و٦ الصبح: القطط والكنّاسين والعيش، وساعة كاملة مفيش حد بيطلب منه حاجة.',
  gl: [['as if they own it', 'كأنها صاحبة المكان'], ['street cleaners', 'عمال نظافة'], ['bakeries', 'أفران'], ['disciplined', 'ملتزم'], ['asking anything of me', 'بيطلب مني حاجة']],
  q: [
    { q: 'What is the city like at four?', o: ['Empty and silent', 'Full of cats and street cleaners', 'Busy with buses', 'Full of bakeries'], a: 1 },
    { q: 'Why do the cleaners talk the whole time?', o: ['They are friends', 'The street is too quiet otherwise', 'Their job requires it', 'They are arguing'], a: 1 },
    { q: 'How did he start waking early?', o: ['By plan', 'By accident', 'A friend told him', 'For work'], a: 1 },
    { q: 'Why does he keep doing it?', o: ['To be productive', 'Because the city asks nothing of him for an hour', 'To exercise', 'Because he cannot sleep'], a: 1 }
  ] },
{ id: 'r_polite', lv: 'C1', t: 'The price of being polite', min: 6,
  text: "I said yes to a wedding, a dinner, and a favour for a colleague last month, and I could not tell you why I said yes to any of them. None of the three was important to me. All three cost me an evening.\n\nBeing polite is not the same as being kind, although we use the two words as if they were. Politeness is a way of avoiding a small, uncomfortable moment now. Kindness is often the opposite: it is telling someone the truth early, while it is still cheap to hear.\n\nWhat I have noticed is that the polite yes is expensive in a way that is hard to explain to other people. You cannot complain about it, because you agreed. You cannot be angry with anyone, because nobody forced you. The cost is invisible, and invisible costs are the ones that quietly build up until one day you are exhausted and cannot point to a single reason.\n\nI am not recommending rudeness. I am suggesting something less dramatic: a pause. Three seconds before the yes, just enough time to ask yourself whether you are being kind or whether you are only being smooth. In my experience, those three seconds have saved me more evenings than any calendar app.",
  ar: 'الفرق بين الذوق واللطف: «أيوه» الذوق بتكلفك من غير ما حد يشوف، والاقتراح إنك تستنى ٣ ثواني قبل ما توافق.',
  gl: [['a favour', 'خدمة/معروف'], ['avoiding', 'بيتجنب'], ['cheap to hear', 'لسه سهل يتقال'], ['build up', 'بيتراكم'], ['smooth', 'لطيف على السطح بس']],
  q: [
    { q: 'What did he agree to last month?', o: ['A wedding, a dinner and a favour', 'Two weddings', 'A trip and a dinner', 'Nothing'], a: 0 },
    { q: 'How does he distinguish politeness from kindness?', o: ['They are the same', 'Politeness avoids a small discomfort now; kindness tells the truth early', 'Kindness is harder to define', 'Politeness is for strangers'], a: 1 },
    { q: 'Why is the polite yes expensive?', o: ['It costs money', 'The cost is invisible and builds up', 'People notice it', 'It takes years'], a: 1 },
    { q: 'What does he recommend?', o: ['Saying no to everything', 'Being rude sometimes', 'A three-second pause before yes', 'Using a calendar app'], a: 2 }
  ] }
];

window.READ = (window.READ || []).concat([
{ id: 'r_a1_morning', lv: 'A1', t: 'My morning', min: 2,
  text: "I wake up at six every day. I drink a cup of tea and I eat bread and cheese. My sister wakes up late. She does not like tea. She drinks milk.\n\nAt seven I go to work. I walk to the bus stop. The bus is small and yellow. It takes twenty minutes. I sit near the window and look at the street.\n\nAt night I go home at six. I eat dinner with my family. We watch TV. I go to bed at ten.",
  ar: 'يوم عادي من الصبح للليل: شاي وفطار، مشي للموقف، أتوبيس، وبالليل عشا مع العيلة.',
  gl: [['wake up', 'أصحى'], ['late', 'متأخر'], ['bus stop', 'موقف الأتوبيس'], ['dinner', 'عشا'], ['go to bed', 'أنام']],
  q: [
    { q: 'What time does he wake up?', o: ['At six', 'At seven', 'At ten', 'At night'], a: 0 },
    { q: 'What does his sister drink?', o: ['Tea', 'Milk', 'Water', 'Coffee'], a: 1 },
    { q: 'How does he go to work?', o: ['By car', 'By bus', 'He walks all the way', 'By train'], a: 1 },
    { q: 'What does the family do after dinner?', o: ['They walk', 'They watch TV', 'They read', 'They go out'], a: 1 }
  ],
  qi: [
    { q: 'Why does the writer sit near the window?', o: ['Because he likes to look at the street', 'Because the bus is full', 'Because he wants to sleep', 'Because his sister asks him'], a: 0 },
    { q: 'What can we say about his sister?', o: ['She is like him in everything', 'She is different from him in her morning', 'She goes to work early', 'She does not live with them'], a: 1 }
  ] },
{ id: 'r_a1_shop', lv: 'A1', t: 'At the shop', min: 2,
  text: "I go to the shop near my house. I want bread and eggs. The man in the shop is old. He says hello and smiles.\n\n\"How much is the bread?\" I ask. \"Five pounds,\" he says. The eggs are twenty pounds. I have thirty pounds. I buy the bread and one egg.\n\nI say thank you and go home. My mother is happy. She makes breakfast for us. It is a good morning.",
  ar: 'شراء عيش وبيض من دكان جنبه، وحساب بسيط، وأمه بتعمل فطار.',
  gl: [['shop', 'دكان'], ['How much', 'بكام'], ['pounds', 'جنيه'], ['breakfast', 'فطار'], ['smiles', 'يبتسم']],
  q: [
    { q: 'What does he want to buy?', o: ['Bread and eggs', 'Milk and tea', 'Rice and meat', 'Water'], a: 0 },
    { q: 'How much is the bread?', o: ['Five pounds', 'Twenty pounds', 'Thirty pounds', 'Ten pounds'], a: 0 },
    { q: 'How many eggs does he buy?', o: ['One', 'Two', 'Twenty', 'None'], a: 0 },
    { q: 'Who makes breakfast?', o: ['The man in the shop', 'His mother', 'He does', 'His father'], a: 1 }
  ],
  qi: [
    { q: 'Why does he buy only one egg?', o: ['He does not like eggs', 'He does not have enough money', 'The shop has no eggs', 'His mother asks for one'], a: 1 },
    { q: 'How does the man in the shop seem?', o: ['Angry', 'Friendly', 'Tired', 'In a hurry'], a: 1 }
  ] },
{ id: 'r_a1_bus', lv: 'A1', t: 'The bus is late', min: 2,
  text: "The bus is late today. I stand at the bus stop for thirty minutes. It is hot. I have water in my bag.\n\nA woman stands next to me. She has a big bag and a small child. The child is tired. He wants to sit.\n\nAfter twenty minutes, the bus comes. It is full of people. I find a place near the door. The woman finds a seat. The child sleeps.\n\nI am late for my class, but I am not angry. I look at the child and I smile.",
  ar: 'الأتوبيس اتأخر، حر، وست واقفة معاها طفل تعبان، ولما الأتوبيس جه لقوا مكان.',
  gl: [['late', 'متأخر'], ['stand', 'أقف'], ['tired', 'تعبان'], ['full of people', 'مليان ناس'], ['seat', 'كرسي']],
  q: [
    { q: 'How long does he wait?', o: ['Ten minutes', 'Twenty minutes', 'Thirty minutes', 'One hour'], a: 2 },
    { q: 'Who stands next to him?', o: ['A man', 'A woman with a child', 'His friend', 'A teacher'], a: 1 },
    { q: 'Does the woman find a seat?', o: ['Yes', 'No', 'She stands near the door', 'She leaves'], a: 0 },
    { q: 'Is he angry about being late?', o: ['Yes, very', 'No', 'He says nothing', 'He calls his teacher'], a: 1 }
  ],
  qi: [
    { q: 'Why is he not angry?', o: ['Because he does not like the class', 'Because he is thinking about the tired child', 'Because the bus is fast', 'Because he is late every day'], a: 1 },
    { q: 'What kind of person is he, from this story?', o: ['He gets angry fast', 'He notices other people', 'He does not like children', 'He never waits'], a: 1 }
  ] },
{ id: 'r_a1_tea', lv: 'A1', t: 'Tea with my neighbour', min: 2,
  text: "My neighbour is seventy years old. Her name is Amma. Every Friday she makes tea for me.\n\nHer house is small but very clean. She has many plants near the window. She puts sugar in my tea and we sit near the plants.\n\nShe tells me about her son. He lives in another city. She shows me his photos. I tell her about my week. She listens and says, \"You are a good boy.\"\n\nI go home after one hour. The tea is always sweet, and I always feel better.",
  ar: 'جارته العجوزة بتعمل شاي كل جمعة، وبتحكيله عن ابنها، وبتحسسه إنه كويس.',
  gl: [['neighbour', 'جار'], ['plants', 'نباتات'], ['sugar', 'سكر'], ['photos', 'صور'], ['sweet', 'حلو']],
  q: [
    { q: 'How old is the neighbour?', o: ['Sixty', 'Seventy', 'Eighty', 'Fifty'], a: 1 },
    { q: 'When does she make tea?', o: ['Every day', 'Every Friday', 'Every Sunday', 'Every month'], a: 1 },
    { q: 'Where is her son?', o: ['In the same city', 'In another city', 'Abroad', 'He is dead'], a: 1 },
    { q: 'How long does he stay?', o: ['One hour', 'Ten minutes', 'All day', 'Two hours'], a: 0 }
  ],
  qi: [
    { q: 'Why does he feel better after the visit?', o: ['Because of the tea only', 'Because someone listens to him', 'Because the house is clean', 'Because of the plants'], a: 1 },
    { q: 'How does Amma feel about her son?', o: ['She forgets him', 'She misses him and talks about him', 'She is angry with him', 'She lives with him'], a: 1 }
  ] },
{ id: 'r_a2_phone', lv: 'A2', t: 'My phone broke', min: 3,
  text: "On Monday my phone fell on the floor and the screen broke. I could see the messages, but I could not open anything. For two days I used an old phone with a very small screen.\n\nThe old phone was slow, but it was quiet. Nobody sent me photos or videos. I read one book in two days. I went to bed early because there was nothing to look at.\n\nOn Wednesday I went to a small shop near the station. The man looked at my phone and said, \"Two hours and 400 pounds.\" I waited in a cafe with a paper and a pen. I wrote a letter to my friend in another city.\n\nWhen I got my phone back, I was happy, but a little sorry too.",
  ar: 'موبايله اتكسر، استخدم موبايل قديم بطيء، وارتاح في هدوء، ولما صلّحه فرح بس زعل شوية.',
  gl: [['screen', 'شاشة'], ['slow', 'بطيء'], ['quiet', 'هادي'], ['waited', 'استنيت'], ['sorry', 'زعلان شوية']],
  q: [
    { q: 'What happened on Monday?', o: ['He lost his phone', 'The screen broke', 'He bought a new phone', 'The phone got wet'], a: 1 },
    { q: 'What could he still do with the broken phone?', o: ['Open apps', 'See messages', 'Call people', 'Nothing at all'], a: 1 },
    { q: 'How long did the repair take?', o: ['Two days', 'Two hours', 'One week', 'Ten minutes'], a: 1 },
    { q: 'What did he do while he waited?', o: ['He watched videos', 'He wrote a letter', 'He slept', 'He went home'], a: 1 }
  ],
  qi: [
    { q: 'Why was he a little sorry when the phone came back?', o: ['It cost too much', 'He liked the quiet of the old phone', 'The screen was not perfect', 'He missed the shop'], a: 1 },
    { q: 'What does this tell us about his usual evenings?', o: ['He usually reads books', 'He usually looks at his phone a lot', 'He usually goes to bed early', 'He usually writes letters'], a: 1 }
  ] },
{ id: 'r_a2_visit', lv: 'A2', t: 'Visiting my grandmother', min: 3,
  text: "Every month I visit my grandmother in the village. The bus takes three hours, and the road is not good, so I always arrive tired.\n\nMy grandmother is eighty. She does not walk well, but she cooks for me every time. She says the food in the city is not real food. She makes rice, chicken, and a big salad from her garden.\n\nLast month I asked her, \"Why do you cook so much? I can eat a little.\" She laughed and said, \"If I stop cooking, who am I?\"\n\nI did not answer. I ate everything. Then I washed the plates and she watched me from her chair. On the bus home, I thought about her question for a long time.",
  ar: 'زيارة شهرية لجدته في القرية، وبتطبخله كل مرة، وسؤالها: لو بطّلت أطبخ أبقى مين؟',
  gl: [['village', 'قرية'], ['road', 'طريق'], ['garden', 'جنينة'], ['washed the plates', 'غسلت الأطباق'], ['for a long time', 'لفترة طويلة']],
  q: [
    { q: 'How long is the bus journey?', o: ['One hour', 'Two hours', 'Three hours', 'All day'], a: 2 },
    { q: 'How old is his grandmother?', o: ['Seventy', 'Eighty', 'Ninety', 'Sixty'], a: 1 },
    { q: 'What does she say about city food?', o: ['It is better', 'It is not real food', 'It is too expensive', 'It is too sweet'], a: 1 },
    { q: 'What did he do after eating?', o: ['He slept', 'He washed the plates', 'He went to the garden', 'He called his mother'], a: 1 }
  ],
  qi: [
    { q: 'What does she mean by "If I stop cooking, who am I?"', o: ['She wants a new job', 'Cooking is a big part of who she is', 'She is tired of cooking', 'She wants him to cook'], a: 1 },
    { q: 'Why did he think about the question for a long time?', o: ['He did not understand the words', 'It made him think about her life and age', 'He was bored on the bus', 'He wanted to ask her again'], a: 1 }
  ] },
{ id: 'r_a2_rain', lv: 'A2', t: 'The day it rained', min: 3,
  text: "In my city it almost never rains. Last Tuesday it rained for two hours, and the whole city changed.\n\nI was in the market when it started. People ran under the shops. The street became a small river in ten minutes. A man near me was selling tomatoes, and his boxes were on the ground. Three of us helped him move the boxes before the water reached them. He said thank you five times.\n\nThen the rain stopped as fast as it started. The sun came back. The street was dirty, but the air was clean and cool.\n\nI walked home slowly. My shoes were full of water, and I was late, but I was happy. Sometimes a small problem makes a good day.",
  ar: 'يوم ما نزل مطر في مدينة مبتمطرش، الناس ساعدت بعض، والجو بقى حلو.',
  gl: [['almost never', 'تقريباً أبداً'], ['ran under', 'جروا تحت'], ['boxes', 'صناديق'], ['dirty', 'وسخ'], ['cool', 'بارد شوية']],
  q: [
    { q: 'How long did it rain?', o: ['Ten minutes', 'Two hours', 'All day', 'Five minutes'], a: 1 },
    { q: 'Where was he when the rain started?', o: ['At home', 'In the market', 'On the bus', 'At work'], a: 1 },
    { q: 'What did he and two others do?', o: ['They ran home', 'They moved a seller\'s boxes', 'They bought tomatoes', 'They waited in a shop'], a: 1 },
    { q: 'How was the air after the rain?', o: ['Hot', 'Clean and cool', 'Dirty', 'The same'], a: 1 }
  ],
  qi: [
    { q: 'Why did the writer say the city "changed"?', o: ['Because buildings fell', 'Because the streets and people\'s behaviour changed', 'Because the market closed', 'Because it became night'], a: 1 },
    { q: 'What does he mean by "a small problem makes a good day"?', o: ['Problems are always good', 'Something unusual and difficult can still leave a good feeling', 'Rain is a problem he likes', 'He likes being late'], a: 1 }
  ] }
]);

window.READ = (window.READ || []).concat([
{ id: 'r_b1_laundry', lv: 'B1', t: 'The washing machine', min: 4,
  text: "Our washing machine has been making a strange noise for three weeks. It is not a loud noise, more like a person clearing his throat, and it only happens at the end of the wash.\n\nI told my wife we should call someone. She said it was nothing and that machines always make noises. I told her that machines that make noises usually stop working at the worst possible moment. We had this conversation four times without deciding anything.\n\nOn Saturday morning the machine stopped in the middle of a wash with all our clothes inside. We carried wet clothes to my mother's flat in two plastic bags. My wife looked at me and said, \"You were right.\" She said it in a flat voice, which is worse than being argued with.\n\nA man came on Monday and fixed it in twenty minutes. The problem was a small plastic part that cost almost nothing. The visit cost three times more than the part.",
  ar: 'غسالة بتعمل صوت غريب، خلاف بينه وبين مراته، وباظت في أسوأ وقت، والتصليح أغلى من القطعة.',
  gl: [['clearing his throat', 'بينحنح'], ['worst possible moment', 'أسوأ وقت ممكن'], ['flat voice', 'صوت بارد'], ['argued with', 'حد يتخانق معاك'], ['cost almost nothing', 'ببلاش تقريباً']],
  q: [
    { q: 'How long has the machine been noisy?', o: ['Three days', 'Three weeks', 'Three months', 'One wash'], a: 1 },
    { q: 'What did his wife think?', o: ['They should call someone immediately', 'It was nothing', 'They should buy a new machine', 'The noise was from the water'], a: 1 },
    { q: 'What happened on Saturday?', o: ['The machine stopped mid-wash', 'The machine was fixed', 'They bought a new machine', 'His mother visited'], a: 0 },
    { q: 'What was the real problem?', o: ['The motor', 'A small plastic part', 'The water pipe', 'The electricity'], a: 1 }
  ],
  qi: [
    { q: 'Why was "You were right" worse than an argument?', o: ['Because she was shouting', 'Because she said it coldly, which showed she was really upset', 'Because she did not mean it', 'Because he wanted to argue'], a: 1 },
    { q: 'What does the last sentence suggest about repairs?', o: ['Parts are expensive', 'The labour costs much more than the part', 'He fixed it himself', 'The machine is old'], a: 1 }
  ] },
{ id: 'r_b1_friend', lv: 'B1', t: 'My friend moved away', min: 4,
  text: "My best friend moved to another country last year. We promised to call every week. For the first two months we did. Then the calls became once a month, and then they became messages, and now they are mostly photographs with no words.\n\nI used to think this meant the friendship was ending. I was angry about it for a while. Then I visited him in the summer, and I understood something: he had not changed at all. He still laughed at the same things, still drank his tea the same way, still asked about my mother.\n\nThe friendship did not end. It just became smaller and stronger, like a photograph you keep in your wallet instead of a wall.\n\nWe call maybe every two months now. It is enough. What I learned is that a friend who is far away is not a friend you are losing. He is a friend you are carrying.",
  ar: 'صاحبه سافر، المكالمات قلّت، ولما زاره فهم إن الصداقة مكملة بس بشكل أصغر وأقوى.',
  gl: [['promised', 'وعدنا'], ['for a while', 'لفترة'], ['laughed at the same things', 'بيضحك على نفس الحاجات'], ['wallet', 'محفظة'], ['carrying', 'شايله معاك']],
  q: [
    { q: 'What did they promise?', o: ['To visit every year', 'To call every week', 'To write letters', 'To move together'], a: 1 },
    { q: 'How often do they call now?', o: ['Every week', 'Every month', 'Every two months', 'Never'], a: 2 },
    { q: 'How did the writer feel at first?', o: ['Happy', 'Angry', 'Bored', 'Nothing'], a: 1 },
    { q: 'What did he notice when he visited?', o: ['His friend had changed a lot', 'His friend was the same person', 'His friend had new friends', 'His friend was unhappy'], a: 1 }
  ],
  qi: [
    { q: 'What does the photograph-in-the-wallet comparison mean?', o: ['Friendship becomes less important', 'Friendship becomes smaller but more personal and valuable', 'Photographs are better than calls', 'He lost the friendship'], a: 1 },
    { q: 'What is the writer\'s opinion about long-distance friendship?', o: ['It always ends', 'It can survive in a different form', 'It needs daily calls', 'It is not real friendship'], a: 1 }
  ] },
{ id: 'r_b2_lift', lv: 'B2', t: 'The lift that always breaks', min: 5,
  text: "The lift in our building breaks about once a month. Everyone complains, and nothing happens, and then it works again and everyone forgets.\n\nWhat interests me is how people behave during the two or three days it is broken. In the first hours there is real anger: phone calls, a meeting in the entrance, promises to write a letter to the owner. By the second day, the anger has turned into something else. People start talking to each other on the stairs. An old man on the fourth floor, who has lived here for thirty years and whose name I did not know, told me the whole history of the building between the second and third floors.\n\nBy the third day the stairs have become normal, and the neighbours greet each other, and someone puts a chair on the landing for the old man to rest.\n\nThen the lift is fixed, and within a week we are all strangers again, standing silently in a small metal box, looking at our phones.",
  ar: 'الأسانسير بيبوظ كل شهر، ولما بيبوظ الناس بتتكلم مع بعض، ولما بيتصلح بيرجعوا غرب.',
  gl: [['complains', 'بيشتكي'], ['landing', 'بسطة السلم'], ['strangers', 'غرب'], ['turned into', 'اتحول لـ'], ['metal box', 'صندوق معدن']],
  q: [
    { q: 'How often does the lift break?', o: ['Every week', 'About once a month', 'Twice a year', 'Every day'], a: 1 },
    { q: 'What happens in the first hours?', o: ['People fix it themselves', 'People get angry and make calls', 'People use the stairs quietly', 'People move out'], a: 1 },
    { q: 'Who told him the history of the building?', o: ['The owner', 'An old man from the fourth floor', 'A neighbour from the second floor', 'The repair man'], a: 1 },
    { q: 'What happens a week after the repair?', o: ['People keep talking', 'They become strangers again', 'They write a letter', 'The lift breaks again'], a: 1 }
  ],
  qi: [
    { q: 'What is the writer really describing?', o: ['A broken lift', 'How a problem can bring people together and how easily that is lost', 'The history of the building', 'The owner\'s laziness'], a: 1 },
    { q: 'What is the tone of the last paragraph?', o: ['Angry', 'Quietly critical and a little sad', 'Funny and light', 'Excited'], a: 1 }
  ] },
{ id: 'r_c1_kitchen', lv: 'C1', t: 'My mother\'s kitchen', min: 6,
  text: "My mother's kitchen is not a beautiful room. The tiles are old, one cupboard door has never closed properly, and there is a stain on the ceiling that has been there since I was a child, shaped roughly like a bird.\n\nShe has been offered a new kitchen twice. Both times she said no, and both times she said it in a way that ended the conversation, so nobody asked again.\n\nFor years I thought this was stubbornness. It was only when I moved into my own flat, with its clean surfaces and its careful lighting, that I understood. My kitchen is a place where food is prepared. Hers is a place where things are known: which drawer sticks, which flame is too high, where the light falls at four in the afternoon. She does not need to look for anything. Her hands remember.\n\nThere is a particular kind of knowledge that only comes from staying in one place for a long time, and it cannot be installed. When I cook in her kitchen, I am slower than she is and I open the wrong cupboards. She watches me and says nothing, which is its own kind of comment.",
  ar: 'مطبخ أمه القديم: مش حلو، بس هي عارفة كل حاجة فيه باللمس، ومعرفة المكان مش بتتركب.',
  gl: [['cupboard', 'دولاب'], ['stain', 'بقعة'], ['stubbornness', 'عناد'], ['sticks', 'بيعلق'], ['its own kind of comment', 'تعليق في حد ذاته']],
  q: [
    { q: 'What is on the ceiling?', o: ['A lamp', 'A stain shaped like a bird', 'A crack', 'A picture'], a: 1 },
    { q: 'How many times was she offered a new kitchen?', o: ['Once', 'Twice', 'Three times', 'Never'], a: 1 },
    { q: 'What did the writer think at first?', o: ['That she was poor', 'That it was stubbornness', 'That the kitchen was dangerous', 'That she wanted a new one'], a: 1 },
    { q: 'Why does she refuse a new kitchen?', o: ['She cannot afford it', 'Her knowledge of this kitchen is in her hands', 'She does not like change in general', 'The owner refuses'], a: 1 }
  ],
  qi: [
    { q: 'What does "it cannot be installed" suggest?', o: ['New kitchens are badly built', 'This kind of knowledge takes time and cannot be bought', 'She is too old to learn', 'The writer prefers old things'], a: 1 },
    { q: 'What does her silence when he opens the wrong cupboard express?', o: ['She is angry', 'A quiet, affectionate judgement', 'She does not notice', 'She wants to teach him'], a: 1 }
  ] },
{ id: 'r_c1_stranger', lv: 'C1', t: 'The stranger who paid', min: 6,
  text: "I was nineteen and I had exactly enough money for the bus home. I bought a coffee, and then I realised, at the counter, that I had counted wrong: I was short by a small amount, small enough to be embarrassing and not small enough to be ignored.\n\nI started the performance everyone knows. I patted my pockets. I said, \"I think I left my wallet,\" which was not true, and I began to put the coffee back.\n\nThe man behind me, who I had not looked at, said to the woman at the counter, \"Add it to mine,\" and then, to me, without any warmth, \"It is nothing.\"\n\nI said thank you three times, which was two times too many, and left. I never learned his name, and I would not recognise his face now. What I remember is not the money. It is the way he did it: quickly, without looking at me for long, without giving me a chance to explain or to be grateful properly. He understood something that took me years to learn: the kindest way to help someone is to make it cost them nothing, including their pride.",
  ar: 'ست صغير لما كان عنده ١٩ سنة: راجل دفع عنه القهوة بسرعة من غير ما يحرجه، والدرس إن الكرم الحقيقي مبياخدش من كرامة حد.',
  gl: [['short by', 'ناقص'], ['patted my pockets', 'دعكت جيوبي'], ['performance', 'تمثيلية'], ['without any warmth', 'من غير أي دفء'], ['pride', 'كرامة']],
  q: [
    { q: 'Why was he short of money?', o: ['He lost his wallet', 'He counted wrong', 'The price changed', 'He bought two coffees'], a: 1 },
    { q: 'What did he say to the woman at the counter?', o: ['That he forgot his money', 'That he left his wallet', 'That the coffee was wrong', 'That he would come back'], a: 1 },
    { q: 'How did the stranger speak to him?', o: ['Warmly', 'Without warmth', 'Angrily', 'He said nothing'], a: 1 },
    { q: 'What does he remember most?', o: ['The amount of money', 'The way the man did it', 'The coffee', 'The woman\'s face'], a: 1 }
  ],
  qi: [
    { q: 'Why was saying thank you three times "two times too many"?', o: ['It was rude', 'It showed how uncomfortable he felt about needing help', 'The man did not hear him', 'It took too long'], a: 1 },
    { q: 'What does the writer mean by helping someone "without costing them their pride"?', o: ['Never help anyone', 'Help quietly so the person does not feel small', 'Give money, not advice', 'Ask for nothing back'], a: 1 }
  ] },
{ id: 'r_c2_noise', lv: 'C2', t: 'On the politics of noise', min: 7,
  text: "Every city has an unofficial hierarchy of sounds, and it is rarely the loudest sounds that are punished.\n\nA drill at eight in the morning is a scandal; a wedding with amplified music until two is a tradition. A car horn is an offence; a call to prayer, whatever one\'s view of it, is architecture. The distinction is not really about decibels. It is about who is entitled to be heard, and when, and by whom. Noise, in this sense, is less an acoustic fact than a social one: it is the sound of somebody else.\n\nWhat makes this difficult to discuss is that the people who complain loudest about noise are usually the people with the most control over their own environment. A man who can close his double-glazed windows experiences the street as an intrusion; a man who cannot experiences it as weather. Both are describing the same street. Only one of them has the vocabulary, and the leisure, to describe it as a problem.\n\nI do not have a solution. I have a suspicion, which is that cities are judged by their silence in exactly the way that people are judged by their clothes: it tells you something, but mostly about the observer.",
  ar: 'الضوضاء مش صوت عالي وبس، دي حاجة اجتماعية: مين من حقه يتسمع وامتى، والمشتكي غالباً هو اللي عنده نافذة تتقفل.',
  gl: [['hierarchy', 'ترتيب/هرم'], ['scandal', 'فضيحة'], ['entitled', 'من حقه'], ['double-glazed', 'زجاج مزدوج'], ['intrusion', 'تطفل']],
  q: [
    { q: 'According to the writer, what decides which sounds are punished?', o: ['How loud they are', 'Who is entitled to be heard', 'The time of day only', 'The law'], a: 1 },
    { q: 'How does a man with double-glazed windows experience the street?', o: ['As weather', 'As an intrusion', 'As music', 'He does not hear it'], a: 1 },
    { q: 'What does the writer say noise really is?', o: ['An acoustic fact', 'A social fact', 'A legal problem', 'A health problem'], a: 1 },
    { q: 'Does the writer offer a solution?', o: ['Yes, better windows', 'Yes, stricter laws', 'No, only a suspicion', 'No, he refuses to discuss it'], a: 2 }
  ],
  qi: [
    { q: 'What does "it is the sound of somebody else" imply?', o: ['Noise is always from neighbours', 'We call sound "noise" when it comes from people unlike us', 'Sound is impersonal', 'Everyone makes noise'], a: 1 },
    { q: 'What is the writer\'s attitude in the final sentence?', o: ['Confident and moralising', 'Ironic and self-aware', 'Angry at the city', 'Indifferent'], a: 1 }
  ] },
{ id: 'r_c2_memory', lv: 'C2', t: 'What we keep and what we lose', min: 7,
  text: "We talk about memory as though it were a cupboard: something we fill, and then open when we need something. The metaphor is convenient and almost entirely wrong.\n\nWhat we call remembering is closer to reconstruction. Each time a story is told, it is rebuilt from fragments, and the rebuilding is influenced by the last telling, by who is listening, and by what we now need the story to mean. This is why families have arguments about events that everyone present remembers differently, and why the person with the most confident memory is not necessarily the most accurate.\n\nThere is a comfort in this that is easy to miss. If memory were a cupboard, then losing things would be a failure, and old age would be nothing but a series of losses. But if memory is a practice, then it can be done well or badly, with care or without, and it can be shared. Two people remembering the same afternoon together will produce something neither of them could produce alone.\n\nThe things I have forgotten are not the things I would have chosen to forget. That is the price. But the things I remember have been shaped, over years, into something I can carry, and I am no longer sure the shaping is a corruption. It may be the only editing that ever made sense of me.",
  ar: 'الذاكرة مش دولاب بنحط فيه ونطلع، دي إعادة بناء كل مرة، وده اللي بيخلي الحكاية قابلة للشيل.',
  gl: [['cupboard', 'دولاب'], ['metaphor', 'استعارة'], ['fragments', 'شظايا'], ['corruption', 'تشويه'], ['editing', 'تحرير']],
  q: [
    { q: 'What metaphor does the writer say is wrong?', o: ['Memory as a river', 'Memory as a cupboard', 'Memory as a photograph', 'Memory as a story'], a: 1 },
    { q: 'What influences each act of remembering?', o: ['Only the original event', 'The last telling, the listener and current needs', 'Only the person\'s age', 'Nothing at all'], a: 1 },
    { q: 'What does the writer say about confident memories?', o: ['They are the most accurate', 'They are not necessarily the most accurate', 'They are always false', 'They belong to old people'], a: 1 },
    { q: 'What does he say about the things he has forgotten?', o: ['They were unimportant', 'They are not the ones he would have chosen', 'He remembers all of them', 'He wants to forget more'], a: 1 }
  ],
  qi: [
    { q: 'What does "it can be shared" add to his argument?', o: ['That memory is private', 'That remembering is an activity people can do together', 'That memory is unreliable', 'That families argue'], a: 1 },
    { q: 'What is his final position on the "shaping" of memory?', o: ['It is a corruption to be resisted', 'It may be what makes his life coherent', 'It is scientifically proven', 'He is unsure and avoids the question'], a: 1 }
  ] },
{ id: 'r_c2_language', lv: 'C2', t: 'The words we borrow', min: 7,
  text: "Every language I have studied has taught me something about the limits of my own, and every one of them has also made me suspicious of the idea that a language can be owned.\n\nWe speak of borrowing words, as though they were books that must be returned. In practice, they are rarely returned, and they change in the keeping. An Arabic word enters English, loses a consonant, gains a new shade of meaning, and comes back to Arabic years later as a stranger wearing familiar clothes. Nobody signed anything. Nobody is owed anything.\n\nThe more interesting question is not where a word came from but what a language makes easy to say. English makes it easy to be precise about time and difficult to be precise about respect; Arabic makes the opposite easy. This is not a defect in either. It is simply that each language has spent centuries being useful to the people who spoke it, and has grown in the direction of their needs.\n\nWhich is why the anxiety about purity always seems to me a little comic. A language that stops borrowing is not pure. It is a language whose speakers have stopped meeting anyone.",
  ar: 'الكلمات المستعارة مش بترجع، واللغة اللي بتبطّل تستلف مش نضيفة، دي لغة أهلها بطّلوا يقابلوا حد.',
  gl: [['limits', 'حدود'], ['suspicious', 'شاكك'], ['shade of meaning', 'فرق دقيق في المعنى'], ['defect', 'عيب'], ['purity', 'نقاء']],
  q: [
    { q: 'What happens to borrowed words, according to the writer?', o: ['They are returned', 'They change and are rarely returned', 'They disappear', 'They stay identical'], a: 1 },
    { q: 'What does English make easy to express?', o: ['Respect', 'Precision about time', 'Politeness', 'Poetry'], a: 1 },
    { q: 'What does he say about the differences between languages?', o: ['One is better', 'They are defects', 'They come from what each language had to be useful for', 'They are random'], a: 2 },
    { q: 'What does he think of the anxiety about purity?', o: ['It is reasonable', 'It is a little comic', 'It is dangerous', 'It is scientific'], a: 1 }
  ],
  qi: [
    { q: 'What does the image of the word coming back "as a stranger wearing familiar clothes" suggest?', o: ['Words are fashionable', 'The returned word looks familiar but means something different', 'Words change clothes', 'Arabic rejects foreign words'], a: 1 },
    { q: 'What is the writer\'s overall view of languages?', o: ['They should be protected from change', 'They are living things shaped by contact and use', 'They are equal in every way', 'They are getting worse'], a: 1 }
  ] },
{ id: 'r_c2_waiting', lv: 'C2', t: 'The art of waiting', min: 7,
  text: "There is a particular kind of waiting that only exists in places where nothing is scheduled: the waiting of a room full of people who have all been told to come at nine, and who all understand that nine means something closer to ten.\n\nForeigners find this intolerable, and they are not wrong to. But it is worth noticing what the waiting does to a room. Because nobody expects anything to begin, nobody is impatient. People talk. A man I had never met explained his son's school problem to me in detail, and I explained my mother's knee, and neither of us was in a hurry to stop. When the doctor finally arrived, at twenty past ten, the room had become something it would not have been at nine sharp: a place where people knew each other.\n\nI am not arguing for inefficiency. I have seen what it costs, and I have been the person waiting with something urgent and no one to talk to. What I am suggesting is narrower: that punctuality is a virtue that quietly purchases something else with its time, and that the something else is often solitude.\n\nThe trick, I think, is to be able to do both. To arrive at nine and be ready for ten. To bring a book and be willing to put it down.",
  ar: 'الاستنى في مكان كل حاجة فيه بتبدأ متأخر: بيخلي الناس تعرف بعض، والدقة بتحسب من وقتك بس بتشتري عزلة.',
  gl: [['scheduled', 'بميعاد محدد'], ['intolerable', 'مش بيتحمل'], ['impatient', 'مش صابر'], ['punctuality', 'الالتزام بالميعاد'], ['solitude', 'عزلة']],
  q: [
    { q: 'What does "nine means something closer to ten" describe?', o: ['A mistake', 'A shared expectation of lateness', 'A rule of the clinic', 'A translation problem'], a: 1 },
    { q: 'What happened in the waiting room?', o: ['People complained', 'People talked and got to know each other', 'Everyone left', 'The doctor came at nine'], a: 1 },
    { q: 'What does the writer say punctuality purchases?', o: ['Respect', 'Solitude', 'Money', 'Health'], a: 1 },
    { q: 'What is his final suggestion?', o: ['Always be late', 'Arrive on time but be ready to wait well', 'Never talk to strangers', 'Bring a book and never look up'], a: 1 }
  ],
  qi: [
    { q: 'Why does he say the foreigners "are not wrong"?', o: ['Because waiting is always bad', 'Because he accepts the real cost of inefficiency', 'Because they complain too much', 'Because he dislikes the room'], a: 1 },
    { q: 'What is the writer\'s method of arguing here?', o: ['He defends one side completely', 'He admits the cost of what he praises, then narrows his claim', 'He uses statistics', 'He tells a joke only'], a: 1 }
  ] }
]);
// أسئلة استنتاج ورأي للنصوص الأولى
(function () {
  const X = {
    r_water: [
      { q: 'Why does he still keep the bottle in the kitchen?', o: ['He needs it for cooking', 'It reminds him of the day the street helped each other', 'He is too lazy to throw it away', 'The shop gave it to him for free'], a: 1 },
      { q: 'What does "people waiting for a bus that never comes" tell us about how they felt?', o: ['They were relaxed', 'They were helpless and a bit foolish', 'They were angry with the bus company', 'They were happy to meet'], a: 1 }
    ],
    r_wedding: [
      { q: 'Why does he say the wedding itself is not what he remembers?', o: ['It was boring', 'The quiet drive home felt more personal and real', 'He left early', 'He does not like his family'], a: 1 },
      { q: 'What does his uncle\'s comment probably mean?', o: ['He drives dangerously', 'He drives like his father, whom the uncle respected', 'He should buy a new car', 'He drives too slowly'], a: 1 }
    ],
    r_flat: [
      { q: 'Why does he still listen for a drop at night?', o: ['The pipe is still leaking', 'The experience left him alert and a bit distrustful', 'He likes the sound', 'He wants to move out'], a: 1 },
      { q: 'What does the plumber\'s sentence "water always finds the cheapest way down" suggest about problems in buildings?', o: ['Water is expensive', 'Small unattended problems get worse and show up somewhere else', 'Plumbers know everything', 'The building was badly built'], a: 1 }
    ],
    r_neighbour: [
      { q: 'Why did the writer spend months preparing a speech?', o: ['He likes writing', 'He was angry and imagined the confrontation as easier than it was', 'His landlord asked him to', 'He wanted to be friends'], a: 1 },
      { q: 'What does the ending suggest about the writer?', o: ['He still wants the neighbour to stop', 'Knowing the reason changed how he hears the noise', 'He moved out', 'He called the police'], a: 1 }
    ],
    r_delivery: [
      { q: 'Why does he say cooking is hard "in a quieter way"?', o: ['It is physically painful', 'The effort is constant and unnoticed rather than dramatic', 'It is silent', 'Nobody helps him'], a: 1 },
      { q: 'What is his main argument about stopping something for a while?', o: ['It saves money', 'It shows you whether you wanted it or just wanted convenience', 'It improves cooking skills', 'It is always better to stop'], a: 1 }
    ],
    r_train: [
      { q: 'What does "how many doors I close without knowing what is behind them" mean?', o: ['He locks his house carefully', 'He refuses conversations before knowing what they might bring', 'He is afraid of strangers', 'He travels a lot'], a: 1 },
      { q: 'Why does he still not talk to strangers, even after the story?', o: ['He did not enjoy it', 'He changed his judgement, not his habit', 'The woman was rude', 'He forgot the lesson'], a: 1 }
    ],
    r_fiveam: [
      { q: 'Why does he insist he is not disciplined or productive?', o: ['He is lazy', 'He wants to separate his habit from the language of self-improvement', 'He wakes late', 'He does not work'], a: 1 },
      { q: 'What does "the city is not asking anything of me" express?', o: ['He feels lonely', 'He feels free of obligations for one hour', 'He is unemployed', 'He dislikes people'], a: 1 }
    ],
    r_polite: [
      { q: 'What is the difference he draws between politeness and kindness?', o: ['Politeness is better', 'Politeness avoids discomfort now; kindness tells the truth early', 'They are the same thing', 'Kindness is for family only'], a: 1 },
      { q: 'Why is a three-second pause useful, according to him?', o: ['It makes you look calm', 'It gives you time to check whether you are being kind or just smooth', 'It delays the answer', 'It is a politeness rule'], a: 1 }
    ]
  };
  (window.READ || []).forEach(r => { if (X[r.id]) r.qi = X[r.id]; });
})();
