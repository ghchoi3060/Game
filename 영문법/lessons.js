// 솔솔학습(영문법) 코스: 조동사·형용사·부사. 초등 4~5학년부터 중학생까지(단원마다 학년 표시).
// 레슨 = 설명 카드(card: [제목, 설명, 예문(영어|우리말)…]) → 문제(qs). 퀴즈(quiz:true)는 앞 레슨 문제 + 퀴즈 전용 문제(qs)에서 10개.
// 문제 종류(키로 구별):
//   c  빈칸 고르기   {c:'She ___ swim.', o:['can','cans','can to'], e:'설명'}            o 의 첫째가 정답(화면에서 섞는다)
//   f  틀린 곳 찾기 {f:'He can sings well.', w:2, r:'sing', e:'…'}                     w = 틀린 낱말 번호(0부터), r = 고친 말
//   k  뜻 고르기    {k:'You must wear a helmet.', o:['헬멧을 써야 한다','…'], e:'…'}    o 의 첫째가 정답
//   s  문장 만들기  {s:'You should see a doctor.', ko:'너는 병원에 가 보는 게 좋겠어.', x:['must'], e:'…'}  x = 섞어 넣을 다른 낱말
window.GRAM={
key:'gram',game:'grammar',title:'솔솔학습(영문법)',
units:[
{t:'조동사 1',lv:'초4~6',ic:'💪',lessons:[
 {id:'m1',t:'can · can\'t',card:[
  ['can = ~할 수 있다','동사 앞에 can 을 붙이면 "할 수 있다"(능력)라는 뜻이 돼요. 못 하면 can\'t(cannot).','I can swim.|나는 수영할 수 있어.','She can\'t ride a bike.|그녀는 자전거를 못 타.'],
  ['조동사 규칙 2가지','① can 뒤에는 늘 동사원형(swims ✗ → swim ○) ② 주어가 he·she 여도 cans 가 아니라 can','He can play the guitar.|그는 기타를 칠 수 있어.'],
  ['can 으로 물어보기','Can 을 맨 앞으로! "~할 수 있니?", "~해도 돼?"(허락)도 돼요.','Can you jump high?|너 높이 뛸 수 있어?','Can I go out?|나가도 돼요?']],
 qs:[
  {c:'My dog ___ swim.',o:['can','cans','can to'],e:'조동사 can 은 주어가 무엇이든 모양이 그대로예요.'},
  {c:'She can ___ very fast.',o:['run','runs','running'],e:'can 뒤에는 동사원형이 와요.'},
  {c:'I ___ ride a bike. I never learned.',o:['can\'t','can','cans'],e:'배운 적이 없으니 "못 탄다" → can\'t'},
  {f:'He can sings very well.',w:2,r:'sing',e:'can 뒤에는 동사원형 sing.'},
  {k:'Can I use your pencil?',o:['연필 써도 돼?','연필 쓸 줄 알아?','연필 썼어?'],e:'Can I ~? 는 "~해도 돼?"(허락)예요.'},
  {s:'Can you play the piano?',ko:'너 피아노 칠 수 있어?',x:['plays'],e:'Can + 주어 + 동사원형 ~?'},
  {c:'___ you help me, please?',o:['Can','Do can','Cans'],e:'물어볼 때는 Can 을 맨 앞에.'}]},
 {id:'m2',t:'will · won\'t',card:[
  ['will = ~할 것이다','앞으로 일어날 일(미래)이나 "~할게"(내 생각)를 말할 때 써요. 부정은 won\'t(will not).','It will rain tomorrow.|내일 비가 올 거야.','I will call you.|내가 전화할게.'],
  ['will 규칙','will 뒤에도 동사원형! 줄여서 I\'ll, you\'ll, she\'ll …','She will be ten next year.|그녀는 내년에 열 살이 될 거야.','I won\'t be late.|안 늦을게.']],
 qs:[
  {c:'I ___ visit my grandma next Sunday.',o:['will','am','was'],e:'next Sunday(미래) → will'},
  {c:'It will ___ cold tomorrow.',o:['be','is','being'],e:'will 뒤에는 동사원형 be.'},
  {f:'She will goes to the park.',w:2,r:'go',e:'will 뒤 동사원형 go.'},
  {c:'Don\'t worry. I ___ forget.',o:['won\'t','will','don\'t will'],e:'"잊지 않을게" → won\'t(will not).'},
  {k:'We will have a test tomorrow.',o:['내일 시험을 볼 거야','어제 시험을 봤어','지금 시험을 보고 있어'],e:'will = 앞으로 할 일'},
  {s:'I will help you.',ko:'내가 도와줄게.',x:['helps'],e:'I + will + 동사원형'}]},
 {id:'m3',t:'must · have to',card:[
  ['must = ~해야 한다','꼭 해야 하는 일(의무)을 말해요. have to 도 거의 같은 뜻.','You must wear a seat belt.|안전벨트를 꼭 매야 해.','I have to clean my room.|나는 방을 치워야 해.'],
  ['have to 는 주어에 맞춰요','he·she·it 이면 has to. must 는 늘 must.','She has to get up early.|그녀는 일찍 일어나야 해.']],
 qs:[
  {c:'You ___ stop at a red light.',o:['must','can','will'],e:'빨간불에는 "멈춰야 한다"(의무) → must'},
  {c:'He ___ to feed his cat every day.',o:['has','have','must'],e:'He 다음에는 has to.'},
  {c:'I have to ___ my homework now.',o:['finish','finishes','finished'],e:'have to 뒤에는 동사원형.'},
  {f:'She must studies for the test.',w:2,r:'study',e:'must 뒤 동사원형 study.'},
  {k:'Students must be quiet in the library.',o:['도서관에서 조용히 해야 한다','도서관에서 조용히 할 수 있다','도서관에서 조용했다'],e:'must = ~해야 한다'},
  {s:'We have to wait here.',ko:'우리는 여기서 기다려야 해.',x:['has'],e:'We + have to + 동사원형'}]},
 {id:'m4',t:'should',card:[
  ['should = ~하는 게 좋겠다','충고하거나 권할 때 써요. must 보다 부드러워요. 부정은 shouldn\'t.','You should drink more water.|물을 더 마시는 게 좋겠어.','You shouldn\'t eat too much candy.|사탕을 너무 많이 먹지 않는 게 좋아.'],
  ['should 로 물어보기','"~할까?"','What should I do?|나 뭐 해야 할까?']],
 qs:[
  {c:'You look tired. You ___ go to bed early.',o:['should','can\'t','won\'t'],e:'피곤해 보이는 친구에게 충고 → should'},
  {c:'You ___ play with fire. It\'s dangerous.',o:['shouldn\'t','should','can'],e:'위험하니까 "하지 않는 게 좋다" → shouldn\'t'},
  {f:'He should to see a doctor.',w:2,r:'see (to 빼기)',e:'should 뒤에는 바로 동사원형. should to ✗'},
  {k:'What should I wear?',o:['뭘 입는 게 좋을까?','뭘 입었어?','뭘 입을 수 있어?'],e:'should I ~? = ~하는 게 좋을까?'},
  {s:'You should say sorry.',ko:'너는 미안하다고 말하는 게 좋겠어.',x:['says'],e:'You + should + 동사원형'},
  {c:'It\'s cold outside. You should ___ a jacket.',o:['wear','wears','wearing'],e:'should 뒤 동사원형'}]},
 {id:'mq1',t:'조동사 퀴즈',quiz:true,from:['m1','m2','m3','m4'],qs:[
  {c:'Look at the clouds. It ___ rain soon.',o:['will','must to','cans'],e:'구름을 보고 앞으로 일어날 일 → will'},
  {c:'___ I open the window?',o:['Can','Do','Am'],e:'허락을 구할 때 Can I ~?'},
  {f:'They must wears uniforms.',w:2,r:'wear',e:'must 뒤 동사원형'}]}
]},
{t:'조동사 2',lv:'중1~3',ic:'🎓',lessons:[
 {id:'n1',t:'부탁 · 허락 (공손하게)',card:[
  ['더 공손한 부탁: Could / Would you ~?','Can you ~? 보다 Could you ~? / Would you ~? 가 더 공손해요.','Could you open the door?|문 좀 열어 주시겠어요?','Would you like some tea?|차 좀 드릴까요? (권유)'],
  ['허락: May I ~?','Can I ~? 보다 정중한 말. 대답은 Yes, you may. / Sure.','May I come in?|들어가도 될까요?']],
 qs:[
  {c:'___ you pass me the salt, please?',o:['Could','Must','Should'],e:'공손한 부탁 → Could you ~?'},
  {c:'___ I borrow your book?',o:['May','Must','Will'],e:'허락을 정중하게 구할 때 → May I ~?'},
  {k:'Would you like some cake?',o:['케이크 좀 드실래요?','케이크를 좋아했나요?','케이크를 먹어야 해요'],e:'Would you like ~? = ~하시겠어요?(권유)'},
  {f:'Could you helping me?',w:2,r:'help',e:'Could 뒤 동사원형'},
  {c:'"May I sit here?" — "Yes, you ___."',o:['may','do','are'],e:'May I ~? → Yes, you may.'},
  {s:'Would you close the window?',ko:'창문 좀 닫아 주시겠어요?',x:['closes'],e:'Would you + 동사원형 ~?'}]},
 {id:'n2',t:'추측: may · might · must · can\'t',card:[
  ['확실한 정도로 고르기','must be: 틀림없이 ~일 거야(아주 확실) → may/might: ~일지도 몰라(반반) → can\'t be: ~일 리가 없어','He must be hungry. He skipped lunch.|점심을 걸렀으니 분명 배고플 거야.','She may be at home.|그녀는 집에 있을지도 몰라.','That can\'t be true!|그게 사실일 리 없어!'],
  ['might 는 may 보다 조금 더 약한 추측','It might snow tonight.|오늘 밤 눈이 올지도 몰라.']],
 qs:[
  {c:'She has been running for an hour. She ___ be tired.',o:['must','can\'t','may not'],e:'한 시간이나 뛰었으니 "분명 피곤할 것" → must'},
  {c:'He just ate a big pizza. He ___ be hungry now.',o:['can\'t','must','should'],e:'방금 피자를 먹었으니 "배고플 리 없다" → can\'t'},
  {c:'Take an umbrella. It ___ rain later.',o:['might','must not','can\'t'],e:'확실하지 않은 추측 → might'},
  {k:'The answer may be wrong.',o:['답이 틀렸을지도 모른다','답은 틀려야 한다','답이 틀릴 수 없다'],e:'may = ~일지도 모른다'},
  {k:'That can\'t be Tom. He is in Busan now.',o:['저 사람이 톰일 리 없다','저 사람은 톰이어야 한다','저 사람은 톰일 수 있다'],e:'can\'t be = ~일 리가 없다'},
  {f:'She must is at school now.',w:2,r:'be',e:'must 뒤 동사원형 be'}]},
 {id:'n3',t:'must not · don\'t have to · had better',card:[
  ['뜻이 완전히 달라요!','must not: ~하면 안 된다(금지) / don\'t have to: ~할 필요 없다','You must not touch it.|그거 만지면 안 돼.','You don\'t have to hurry.|서두를 필요 없어.'],
  ['had better = ~하는 게 낫다(안 하면 곤란)','should 보다 강한 충고. had better 뒤 동사원형, 부정은 had better not.','You had better leave now.|지금 출발하는 게 좋겠어.','You\'d better not be late.|늦지 않는 게 좋을 거야.']],
 qs:[
  {c:'Tomorrow is Saturday. You ___ go to school.',o:['don\'t have to','must not','have to'],e:'토요일이라 "갈 필요가 없다" → don\'t have to'},
  {c:'You ___ run by the pool. It\'s dangerous.',o:['must not','don\'t have to','had better'],e:'위험하니까 금지 → must not'},
  {c:'It\'s late. You had better ___ home.',o:['go','to go','going'],e:'had better 뒤 동사원형'},
  {k:'You don\'t have to bring lunch.',o:['점심을 가져올 필요 없다','점심을 가져오면 안 된다','점심을 꼭 가져와야 한다'],e:'don\'t have to = ~할 필요 없다'},
  {f:'She doesn\'t has to wait.',w:2,r:'have',e:'doesn\'t 다음에는 have: She doesn\'t have to wait.'},
  {s:'You had better not eat that.',ko:'너 그거 안 먹는 게 좋을 거야.',x:['don\'t'],e:'had better not + 동사원형'}]},
 {id:'n4',t:'과거: could · had to · used to',card:[
  ['과거 모양','can → could(~할 수 있었다) / must·have to → had to(~해야 했다)','I could read when I was five.|나는 다섯 살 때 읽을 수 있었어.','We had to wait for an hour.|우리는 한 시간을 기다려야 했어.'],
  ['used to = (예전에) ~하곤 했다, ~이었다','지금은 아닌 과거의 습관·상태.','I used to live in Daegu.|나는 예전에 대구에 살았어(지금은 아님).']],
 qs:[
  {c:'Yesterday I ___ finish my report before 6.',o:['had to','must','have to'],e:'yesterday(과거) + 의무 → had to'},
  {c:'When she was young, she ___ swim very well.',o:['could','can','cans'],e:'과거의 능력 → could'},
  {c:'He ___ play soccer, but now he plays tennis.',o:['used to','uses to','is used'],e:'예전 습관(지금은 아님) → used to'},
  {f:'I used to living in Seoul.',w:3,r:'live',e:'used to 뒤 동사원형 live'},
  {k:'There used to be a big tree here.',o:['예전에 여기 큰 나무가 있었다','여기 큰 나무를 쓰곤 했다','여기 큰 나무가 있을 것이다'],e:'used to be = 예전에 ~이 있었다'},
  {s:'We had to walk home.',ko:'우리는 집까지 걸어가야 했어.',x:['must'],e:'had to + 동사원형'}]},
 {id:'nq1',t:'조동사 퀴즈 2',quiz:true,from:['n1','n2','n3','n4','m3','m4'],qs:[
  {c:'You ___ tell anyone. It\'s a secret.',o:['must not','don\'t have to','used to'],e:'비밀이니까 "말하면 안 된다" → must not'},
  {c:'The lights are off. They ___ be out.',o:['must','can\'t','had to'],e:'불이 꺼져 있으니 분명 나갔을 것 → must'}]}
]},
{t:'형용사',lv:'초5~중2',ic:'🎨',lessons:[
 {id:'a1',t:'형용사 자리',card:[
  ['형용사 = 모양·상태를 꾸미는 말','두 군데에 와요. ① 명사 앞: a big dog ② be동사 뒤: The dog is big.','She has a red bag.|그녀는 빨간 가방이 있어.','The soup is hot.|수프가 뜨거워.'],
  ['감각동사 + 형용사','look·feel·sound·smell·taste 뒤에는 형용사! (부사 ✗)','You look happy.|너 행복해 보여.','This cake tastes sweet.|이 케이크는 달콤한 맛이 나.']],
 qs:[
  {c:'I have a ___ cat.',o:['cute','cutely','cuteness'],e:'명사 cat 앞에서 꾸미는 말 → 형용사 cute'},
  {c:'The music sounds ___.',o:['beautiful','beautifully','beauty'],e:'sound(감각동사) 뒤에는 형용사'},
  {c:'She looks ___ today.',o:['sad','sadly','sadness'],e:'look + 형용사 = ~해 보이다'},
  {f:'This flower smells sweetly.',w:3,r:'sweet',e:'smell(감각동사) 뒤 형용사 sweet'},
  {s:'It is a very tall building.',ko:'그것은 아주 높은 건물이야.',x:['more'],e:'a + very + 형용사 + 명사'},
  {k:'He feels sick.',o:['그는 몸이 아프다','그는 아프게 만진다','그는 아픈 사람을 느낀다'],e:'feel + 형용사 = (몸·기분이) ~하다'}]},
 {id:'a2',t:'비교급 · 최상급',card:[
  ['비교급: 더 ~한 (… than)','짧은 말은 -er, 긴 말은 more. tall → taller, big → bigger, easy → easier, beautiful → more beautiful','A cat is smaller than a dog.|고양이는 개보다 작아.'],
  ['최상급: 가장 ~한 (the …)','-est / the most','He is the tallest in my class.|그는 우리 반에서 가장 커.','This is the most interesting book.|이게 가장 재미있는 책이야.'],
  ['모양이 바뀌는 말','good/well → better → best, bad → worse → worst, many/much → more → most','My English is better than before.|내 영어가 전보다 나아졌어.']],
 qs:[
  {c:'An elephant is ___ than a horse.',o:['bigger','biger','more big'],e:'big 은 g 를 하나 더 붙여 bigger'},
  {c:'Mt. Everest is the ___ mountain in the world.',o:['highest','higher','most high'],e:'the + 최상급 highest'},
  {c:'This question is ___ than that one.',o:['more difficult','difficulter','most difficult'],e:'긴 말 difficult → more difficult'},
  {c:'Today is ___ than yesterday. I feel great!',o:['better','gooder','best'],e:'good 의 비교급은 better'},
  {f:'She is the most smart student in our school.',w:3,r:'smartest',e:'짧은 말 smart → the smartest'},
  {c:'Summer is ___ than spring.',o:['hotter','hoter','more hot'],e:'hot → hotter(t 하나 더)'},
  {s:'My bag is heavier than yours.',ko:'내 가방이 네 것보다 더 무거워.',x:['heavyer'],e:'heavy → heavier(y 를 i 로)'}]},
 {id:'a3',t:'감정 형용사 -ing · -ed',card:[
  ['-ing: 그 감정을 일으키는 것','The movie was boring.|그 영화는 지루했어(영화가 지루하게 만듦).'],
  ['-ed: 그 감정을 느끼는 사람','I was bored.|나는 지루했어(내가 지루함을 느낌).','She is interested in music.|그녀는 음악에 관심이 있어.'],
  ['자주 나오는 짝','interesting/interested, exciting/excited, surprising/surprised, tiring/tired']],
 qs:[
  {c:'The game was very ___.',o:['exciting','excited','excite'],e:'게임이 신나게 만듦 → exciting'},
  {c:'I was ___ at the news.',o:['surprised','surprising','surprise'],e:'내가 놀람을 느낌 → surprised'},
  {c:'Are you ___ in science?',o:['interested','interesting','interest'],e:'be interested in = ~에 관심이 있다'},
  {f:'I am so tiring after soccer.',w:3,r:'tired',e:'내가 피곤함을 느낌 → tired'},
  {k:'The lesson was boring.',o:['수업이 지루했다','수업이 지루함을 느꼈다','수업이 바빴다'],e:'-ing = 그 감정을 일으킴'},
  {c:'The children were ___ about the trip.',o:['excited','exciting','excitement'],e:'아이들이 신남을 느낌 → excited'}]},
 {id:'a4',t:'수량: many · much · a few · a little',card:[
  ['셀 수 있나 없나','셀 수 있는 것(books, friends): many, a few / 셀 수 없는 것(water, money, time): much, a little','I have many friends.|친구가 많아.','We don\'t have much time.|시간이 많지 않아.'],
  ['a 가 있으면 "조금 있다", 없으면 "거의 없다"','a few / a little: 조금 있다(긍정) · few / little: 거의 없다(부정)','I have a few cookies.|쿠키가 몇 개 있어.','There is little milk.|우유가 거의 없어.']],
 qs:[
  {c:'How ___ apples do you want?',o:['many','much','little'],e:'apples(셀 수 있음) → many'},
  {c:'How ___ water do you drink a day?',o:['much','many','few'],e:'water(셀 수 없음) → much'},
  {c:'I have ___ money. Let\'s buy some snacks.',o:['a little','a few','many'],e:'돈(셀 수 없음)이 조금 있음 → a little'},
  {c:'There were ___ people in the park. It was almost empty.',o:['few','a few','much'],e:'"거의 없었다" → few(사람은 셀 수 있음)'},
  {f:'She has much books.',w:2,r:'many',e:'books(셀 수 있음) → many'},
  {k:'I have a few questions.',o:['질문이 몇 개 있다','질문이 거의 없다','질문이 아주 많다'],e:'a few = 조금 있다'}]},
 {id:'aq1',t:'형용사 퀴즈',quiz:true,from:['a1','a2','a3','a4'],qs:[
  {c:'This is ___ movie I have ever seen.',o:['the best','the better','the goodest'],e:'최상급 the best'},
  {c:'He felt ___ after the long trip.',o:['tired','tiring','tiredly'],e:'feel + 형용사, 사람이 느낌 → tired'}]}
]},
{t:'부사',lv:'초5~중2',ic:'🏃',lessons:[
 {id:'d1',t:'부사 만들기 (-ly)',card:[
  ['부사 = 동사·형용사·문장을 꾸미는 말','"어떻게?"에 대한 답. 보통 형용사 + ly','slow → slowly, quiet → quietly, happy → happily(y→i), careful → carefully','She speaks slowly.|그녀는 천천히 말해.'],
  ['모양이 같은 말 · 바뀌는 말','fast → fast, hard → hard, early → early, late → late, good → well (goodly ✗)','He runs fast.|그는 빨리 달려.','You did well!|잘했어!']],
 qs:[
  {c:'Please speak ___. The baby is sleeping.',o:['quietly','quiet','quietness'],e:'speak 를 꾸밈 → 부사 quietly'},
  {c:'The children played ___.',o:['happily','happyly','happy'],e:'happy → happily(y 를 i 로)'},
  {c:'He drives very ___.',o:['carefully','careful','carefuly'],e:'drive 를 꾸밈 → carefully'},
  {c:'She sings ___.',o:['well','good','goodly'],e:'good 의 부사는 well'},
  {f:'He runs fastly.',w:2,r:'fast',e:'fast 는 형용사·부사 모양이 같아요. fastly ✗'},
  {s:'Please read it slowly.',ko:'그거 천천히 읽어 줘.',x:['slow'],e:'동사 read 를 꾸미는 부사 slowly'}]},
 {id:'d2',t:'빈도부사 자리',card:[
  ['얼마나 자주?','always(항상) > usually(보통) > often(자주) > sometimes(가끔) > never(전혀 안)'],
  ['자리 규칙','일반동사 앞 / be동사·조동사 뒤','I always get up at 7.|나는 항상 7시에 일어나.','She is never late.|그녀는 절대 늦지 않아.','You can always ask me.|언제든 나한테 물어봐도 돼.']],
 qs:[
  {s:'I usually walk to school.',ko:'나는 보통 걸어서 학교에 가.',x:['am'],e:'일반동사 walk 앞에 usually'},
  {s:'He is always kind.',ko:'그는 항상 친절해.',x:['does'],e:'be동사 is 뒤에 always'},
  {f:'She goes often to the library.',w:2,r:'often goes',e:'빈도부사는 일반동사 앞: She often goes to the library.'},
  {c:'Tom ___ eats vegetables. He hates them.',o:['never','always','usually'],e:'채소를 싫어하니 "절대 안 먹는다" → never'},
  {k:'We sometimes play badminton.',o:['우리는 가끔 배드민턴을 친다','우리는 항상 배드민턴을 친다','우리는 배드민턴을 안 친다'],e:'sometimes = 가끔'},
  {f:'I never am late for class.',w:1,r:'am never',e:'be동사 뒤에: I am never late for class.'}]},
 {id:'d3',t:'형용사일까, 부사일까?',card:[
  ['꾸미는 대상을 보세요','명사를 꾸미거나 be·감각동사 뒤 → 형용사 / 동사를 꾸미면 → 부사','He is a careful driver.|그는 조심성 있는 운전자야(명사 driver).','He drives carefully.|그는 조심해서 운전해(동사 drives).'],
  ['good 과 well','good: 형용사(좋은) / well: 부사(잘). 단, well 은 "건강한"이란 형용사로도 써요.','She is a good singer.|그녀는 노래를 잘하는 사람이야.','She sings well.|그녀는 노래를 잘해.']],
 qs:[
  {c:'He is a ___ swimmer.',o:['good','well','goodly'],e:'명사 swimmer 를 꾸밈 → good'},
  {c:'He swims ___.',o:['well','good','goodly'],e:'동사 swims 를 꾸밈 → well'},
  {c:'The test was ___ easy.',o:['really','real','reality'],e:'형용사 easy 를 꾸밈 → 부사 really'},
  {c:'The sky looks ___.',o:['beautiful','beautifully','beauty'],e:'look(감각동사) + 형용사'},
  {f:'She answered the question correct.',w:4,r:'correctly',e:'동사 answered 를 꾸밈 → 부사 correctly'},
  {k:'He worked hard and passed the test easily.',o:['열심히 해서 시험에 쉽게 붙었다','어렵게 일해서 시험이 쉬웠다','시험이 어려워서 쉬었다'],e:'hard(열심히), easily(쉽게) 모두 부사'}]},
 {id:'d4',t:'헷갈리는 부사 (중학)',card:[
  ['-ly 가 붙으면 뜻이 바뀌는 말','hard: 열심히 ↔ hardly: 거의 ~않다 / late: 늦게 ↔ lately: 최근에 / high: 높이 ↔ highly: 매우','She studies hard.|그녀는 열심히 공부해.','I can hardly hear you.|네 말이 거의 안 들려.'],
  ['enough 자리','형용사·부사 뒤: old enough(충분히 나이 든) / 명사 앞: enough money','He is old enough to drive.|그는 운전할 만큼 나이가 됐어.']],
 qs:[
  {c:'I was so tired that I could ___ walk.',o:['hardly','hard','hardy'],e:'"거의 걸을 수 없었다" → hardly'},
  {c:'Have you seen him ___?',o:['lately','late','latest'],e:'"최근에" → lately'},
  {c:'He studied ___ and got an A.',o:['hard','hardly','hards'],e:'"열심히" → hard'},
  {f:'She is enough tall to reach the shelf.',w:2,r:'tall enough',e:'enough 는 형용사 뒤: tall enough'},
  {k:'This book is highly recommended.',o:['이 책은 매우 추천된다','이 책은 높은 곳에 있다','이 책은 거의 추천되지 않는다'],e:'highly = 매우'},
  {s:'We have enough time.',ko:'우리는 시간이 충분해.',x:['timely'],e:'enough + 명사'}]},
 {id:'dq1',t:'부사 퀴즈',quiz:true,from:['d1','d2','d3','d4'],qs:[
  {c:'She ___ forgets her homework. She is very careful.',o:['never','always','often'],e:'조심성이 많으니 "절대 잊지 않는다" → never'},
  {c:'The turtle moved ___.',o:['slowly','slow','slowness'],e:'동사 moved 를 꾸밈 → slowly'}]}
]},
{t:'총정리',lv:'중1~3',ic:'🏆',lessons:[
 {id:'z1',t:'총정리 퀴즈',quiz:true,from:['m1','m2','m3','m4','n1','n2','n3','n4','a1','a2','a3','a4','d1','d2','d3','d4'],n:15,qs:[
  {c:'You ___ be hungry. You just had dinner!',o:['can\'t','must','should'],e:'방금 저녁을 먹었으니 "배고플 리 없다"'},
  {c:'She speaks English ___ than her brother.',o:['better','gooder','more well'],e:'well 의 비교급 better'},
  {f:'He was very exciting about the trip.',w:3,r:'excited',e:'사람이 신남을 느낌 → excited'}]}
]}
]};
