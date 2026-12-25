// 솔솔학습(영문법) 코스: 사용자가 정한 순서(2026-12-25) — to부정사 → 시제 → 형용사 → 부사 → 조동사(1·2 합침, open:1 = 앞 레슨과 상관없이 늘 열림) → 과거분사 → 수동태 → 관계대명사 → 총정리. 초등 4~5학년부터 중학생까지(단원마다 학년 표시).
// 레슨 = 설명 카드(card: [제목, 설명, 예문(영어|우리말)…]) → 문제(qs). 퀴즈(quiz:true)는 앞 레슨 문제 + 퀴즈 전용 문제(qs)에서 10개.
// 문제 종류(키로 구별):
//   c  빈칸 고르기   {c:'She ___ swim.', o:['can','cans','can to'], e:'설명'}            o 의 첫째가 정답(화면에서 섞는다)
//   f  틀린 곳 찾기 {f:'He can sings well.', w:2, r:'sing', e:'…'}                     w = 틀린 낱말 번호(0부터), r = 고친 말
//   k  뜻 고르기    {k:'You must wear a helmet.', o:['헬멧을 써야 한다','…'], e:'…'}    o 의 첫째가 정답
//   s  문장 만들기  {s:'You should see a doctor.', ko:'너는 병원에 가 보는 게 좋겠어.', x:['must'], e:'…'}  x = 섞어 넣을 다른 낱말
window.GRAM={
key:'gram',game:'grammar',title:'솔솔학습(영문법)',
units:[
{t:'to부정사',lv:'중1~3',ic:'🎯',lessons:[
 {id:'i1',t:'to + 동사원형 (~하는 것)',card:[
  ['to부정사 = to + 동사원형','"~하는 것"처럼 명사 자리에 와요. 동사 뒤에 자주 나와요: want to, like to, hope to, plan to, decide to, need to','I want to be a vet.|나는 수의사가 되고 싶어.','She decided to join the club.|그녀는 동아리에 들어가기로 했어.'],
  ['주어 자리는 It ~ to …','To learn English is fun. 보다 It is fun to learn English. 를 더 많이 써요.','It is important to sleep well.|잘 자는 것은 중요해.']],
 qs:[
  {c:'I want ___ a new bike.',o:['to buy','buy','buying to'],e:'want + to + 동사원형'},
  {c:'She hopes to ___ a singer.',o:['become','becomes','became'],e:'to 뒤에는 동사원형'},
  {c:'It is fun ___ with friends.',o:['to play','play','played'],e:'It is ~ to + 동사원형'},
  {f:'We decided to went home early.',w:3,r:'go',e:'to 뒤 동사원형 go'},
  {k:'My plan is to travel around the world.',o:['내 계획은 세계 여행을 하는 것이다','나는 세계 여행을 했다','나는 세계 여행을 계획했다'],e:'to travel = 여행하는 것'},
  {s:'I need to study tonight.',ko:'나는 오늘 밤 공부해야 해.',x:['studies'],e:'need + to + 동사원형(study)'}]},
 {id:'i2',t:'명사 꾸미기 (~할)',card:[
  ['명사 + to부정사 = ~할 (명사)','명사 바로 뒤에서 꾸며요.','I have a lot of homework to do.|나는 할 숙제가 많아.','Do you want something to drink?|마실 것 좀 줄까?'],
  ['-thing + 형용사 + to','something cold to drink (차가운 마실 것)','It\'s time to go to bed.|잘 시간이야.']],
 qs:[
  {c:'I have no time ___ TV.',o:['to watch','watch','watches'],e:'time + to watch = 볼 시간'},
  {c:'Give me something ___.',o:['to eat','eat','eating to'],e:'something + to eat = 먹을 것'},
  {c:'She needs a friend ___ with.',o:['to talk','talk','talking'],e:'a friend to talk with = 이야기할 친구'},
  {c:'It is hot. I want something ___.',o:['cold to drink','to drink cold','drink cold'],e:'-thing + 형용사 + to: something cold to drink'},
  {k:'He has many books to read.',o:['그는 읽을 책이 많다','그는 책을 많이 읽었다','그는 책을 읽기 위해 산다'],e:'books to read = 읽을 책'},
  {s:'It is time to say goodbye.',ko:'작별 인사를 할 시간이야.',x:['saying'],e:'time + to say = 말할 시간(명사 꾸미기)'}]},
 {id:'i3',t:'~하기 위해 · ~해서',card:[
  ['목적: ~하기 위해','문장 뒤에 to + 동사원형','I went to the store to buy milk.|나는 우유를 사러 가게에 갔어.','She studies hard to pass the test.|그녀는 시험에 붙으려고 열심히 공부해.'],
  ['감정의 이유: ~해서','glad / happy / sad / sorry / surprised + to','I\'m glad to see you.|만나서 반가워.','She was sad to hear the news.|그녀는 그 소식을 듣고 슬펐어.']],
 qs:[
  {c:'He got up early ___ the first bus.',o:['to catch','catch','catches'],e:'목적(~하기 위해) → to catch'},
  {c:'I\'m happy ___ you again.',o:['to meet','meet','met'],e:'감정 + to = ~해서'},
  {k:'She saved money to buy a laptop.',o:['노트북을 사려고 돈을 모았다','노트북을 사서 돈을 모았다','노트북을 산 돈을 모았다'],e:'to buy = 사기 위해(목적)'},
  {k:'We were surprised to see him there.',o:['거기서 그를 보고 놀랐다','그를 보려고 놀랐다','그를 볼 것에 놀랄 것이다'],e:'surprised to see = 보고 놀랐다(감정의 이유)'},
  {f:'I came here for meet you.',w:3,r:'to',e:'목적은 to + 동사원형: to meet you'},
  {s:'We went to the library to borrow books.',ko:'우리는 책을 빌리러 도서관에 갔어.',x:['for'],e:'목적(~하러)은 to + 동사원형: to borrow'}]},
 {id:'i4',t:'too~to · enough to · how to',card:[
  ['too + 형용사 + to = 너무 ~해서 …할 수 없다','The box is too heavy to lift.|상자가 너무 무거워서 들 수 없어.'],
  ['형용사 + enough + to = …할 만큼 충분히 ~하다','He is tall enough to touch the ceiling.|그는 천장에 닿을 만큼 키가 커.'],
  ['의문사 + to','how to (~하는 방법), what to (무엇을 ~할지), where to (어디로 ~할지)','I don\'t know how to swim.|나는 수영하는 법을 몰라.','Tell me what to do.|뭘 해야 할지 말해 줘.']],
 qs:[
  {c:'The tea is ___ hot to drink.',o:['too','enough','very'],e:'너무 뜨거워서 못 마심 → too ~ to'},
  {c:'She is old ___ to go to school.',o:['enough','too','so'],e:'형용사 + enough + to'},
  {c:'Can you teach me ___ to use this app?',o:['how','what','who'],e:'how to = ~하는 방법'},
  {k:'I was too tired to walk.',o:['너무 피곤해서 걸을 수 없었다','걸을 만큼 피곤했다','걸어서 피곤했다'],e:'too ~ to = 너무 ~해서 …할 수 없다'},
  {f:'He is enough strong to carry it.',w:2,r:'strong enough',e:'enough 는 형용사 뒤: strong enough'},
  {s:'I don\'t know what to say.',ko:'무슨 말을 해야 할지 모르겠어.',x:['how'],e:'what to say = 무슨 말을 할지(의문사 + to)'}]},
 {id:'iq1',t:'to부정사 퀴즈',quiz:true,from:['i1','i2','i3','i4'],qs:[
  {c:'She went to the bakery ___ some bread.',o:['to buy','buying','bought'],e:'목적(~하러) → to buy'},
  {c:'Do you know where ___ the tickets?',o:['to get','get','getting'],e:'where to + 동사원형 = 어디서 ~할지'}]}
]},
{t:'시제',lv:'초5~중2',ic:'⏰',lessons:[
 {id:'t1',t:'현재 · 현재진행',card:[
  ['현재: 늘 하는 일·사실','주어가 he·she·it(3인칭 하나)이면 동사에 -s/-es. 부정은 don\'t / doesn\'t + 동사원형.','I play soccer every day.|나는 매일 축구를 해.','She watches TV after dinner.|그녀는 저녁 먹고 TV를 봐.','He doesn\'t like carrots.|그는 당근을 안 좋아해.'],
  ['현재진행: 지금 하고 있는 일','am/is/are + 동사-ing','I am reading a book now.|나는 지금 책을 읽고 있어.','They are swimming.|그들은 수영하고 있어.'],
  ['-ing 붙이는 법','make → making(e 빼기), run → running(자음 하나 더), lie → lying']],
 qs:[
  {c:'My brother ___ to school by bus.',o:['goes','go','going'],e:'My brother(3인칭 하나) → goes'},
  {c:'Look! The baby ___.',o:['is sleeping','sleeps','sleep'],e:'Look!(지금 보이는 일) → 현재진행 is sleeping'},
  {c:'She ___ like spicy food.',o:['doesn\'t','don\'t','isn\'t'],e:'She + doesn\'t + 동사원형'},
  {f:'He play the piano every Sunday.',w:1,r:'plays',e:'He(3인칭 하나) + plays'},
  {f:'They are runing in the park.',w:2,r:'running',e:'run → running(n 하나 더)'},
  {k:'What are you doing?',o:['너 지금 뭐 하고 있어?','너 뭐 했어?','너 뭐 할 거야?'],e:'are you -ing? = 지금 ~하고 있니?'},
  {s:'We are making a cake.',ko:'우리는 케이크를 만들고 있어.',x:['makeing'],e:'make → making(e 빼고 -ing)'}]},
 {id:'t2',t:'과거',card:[
  ['과거: 이미 끝난 일','보통 동사 + -ed: play → played, study → studied, stop → stopped','I played games yesterday.|나는 어제 게임을 했어.'],
  ['모양이 바뀌는 동사(불규칙)','go → went, eat → ate, see → saw, have → had, make → made, come → came, buy → bought','We went to the zoo last week.|우리는 지난주에 동물원에 갔어.'],
  ['부정·질문은 did','didn\'t + 동사원형 / Did you + 동사원형 ~?','I didn\'t see him.|나는 그를 못 봤어.','Did you finish your homework?|숙제 다 했어?']],
 qs:[
  {c:'I ___ a movie last night.',o:['watched','watch','watching'],e:'last night(과거) → watched'},
  {c:'We ___ to the beach last summer.',o:['went','goed','go'],e:'go 의 과거는 went(불규칙)'},
  {c:'She ___ her homework yesterday.',o:['didn\'t do','didn\'t did','doesn\'t do'],e:'didn\'t 뒤에는 동사원형 do'},
  {f:'Did you saw the rainbow?',w:2,r:'see',e:'Did + 주어 + 동사원형 see'},
  {f:'He studyed hard for the test.',w:1,r:'studied',e:'study → studied(y 를 i 로)'},
  {k:'I bought a new bag.',o:['새 가방을 샀다','새 가방을 살 것이다','새 가방을 사고 있다'],e:'bought = buy 의 과거'},
  {s:'They ate pizza for lunch.',ko:'그들은 점심으로 피자를 먹었어.',x:['eated'],e:'eat → ate(불규칙)'}]},
 {id:'t3',t:'미래: will · be going to',card:[
  ['will: 미래·그 자리에서 정한 일','I will call you later.|이따가 전화할게.'],
  ['be going to: 이미 계획한 일, 곧 일어날 일','am/is/are going to + 동사원형','I am going to visit Jeju next month.|다음 달에 제주에 갈 거야(계획).','Look at the clouds! It is going to rain.|구름 좀 봐! 비가 오겠어.']],
 qs:[
  {c:'We ___ going to have a party tomorrow.',o:['are','will','do'],e:'We + are going to'},
  {c:'She is going to ___ a new phone.',o:['buy','buys','bought'],e:'be going to 뒤 동사원형'},
  {c:'"The phone is ringing." — "OK, I ___ get it."',o:['will','am going','was'],e:'그 자리에서 정한 일 → will'},
  {f:'He is going to visits his uncle.',w:4,r:'visit',e:'going to 뒤 동사원형 visit'},
  {k:'It is going to snow tonight.',o:['오늘 밤 눈이 올 것 같다','오늘 밤 눈이 왔다','오늘 밤 눈 속으로 간다'],e:'be going to = ~할 것이다(곧 일어날 일)'},
  {s:'I am going to learn Chinese.',ko:'나는 중국어를 배울 거야.',x:['will'],e:'I + am going to + 동사원형(learn)'}]},
 {id:'t4',t:'현재완료 (중학)',card:[
  ['have/has + 과거분사(p.p.)','과거에 일어난 일이 지금까지 이어지거나 지금과 관련 있을 때. he·she 는 has.','I have lived here for five years.|나는 여기서 5년째 살고 있어(계속).','She has lost her key.|그녀는 열쇠를 잃어버렸어(그래서 지금 없음).'],
  ['경험: ever · never','Have you ever ~? = ~해 본 적 있니?','Have you ever been to Japan?|일본에 가 본 적 있어?','I have never seen snow.|나는 눈을 본 적이 없어.'],
  ['for · since / already · yet','for + 기간(for two years), since + 시작점(since 2020) / already 이미, yet (부정문) 아직','I haven\'t finished it yet.|아직 못 끝냈어.'],
  ['조심! 과거 시점 말과는 못 씀','yesterday, last year, ago 가 있으면 과거형. I have seen him yesterday ✗ → I saw him yesterday ○']],
 qs:[
  {c:'I ___ in this town since 2019.',o:['have lived','lived','am living'],e:'since(그때부터 지금까지) → 현재완료'},
  {c:'___ you ever eaten Indian food?',o:['Have','Did','Are'],e:'경험 → Have you ever + p.p.?'},
  {c:'She has studied English ___ three years.',o:['for','since','ago'],e:'기간(three years) 앞에는 for'},
  {c:'I ___ him two days ago.',o:['met','have met','meet'],e:'ago(과거 시점)와는 과거형 met'},
  {f:'He have already finished his lunch.',w:1,r:'has',e:'He → has + p.p.'},
  {k:'I have never ridden a horse.',o:['말을 타 본 적이 없다','말을 탈 수 없다','말을 타지 않을 것이다'],e:'have never + p.p. = ~해 본 적이 없다'},
  {s:'Have you finished your homework yet?',ko:'너 숙제 벌써 다 했어?',x:['Did'],e:'현재완료 질문: Have + 주어 + 과거분사(finished) ~ yet?'}]},
 {id:'tq1',t:'시제 퀴즈',quiz:true,from:['t1','t2','t3','t4'],qs:[
  {c:'Listen! Someone ___ at the door.',o:['is knocking','knocks','knocked'],e:'Listen!(지금 일어나는 일) → 현재진행'},
  {c:'My father ___ a doctor ten years ago.',o:['was','has been','is'],e:'ten years ago(과거 시점) → was'}]}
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
  {c:'He felt ___ after the long trip.',o:['tired','tiring','tiredly'],e:'feel + 형용사, 사람이 느낌 → tired'}]},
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
  {c:'The turtle moved ___.',o:['slowly','slow','slowness'],e:'동사 moved 를 꾸밈 → slowly'}]},
]},
{t:'조동사',lv:'초4~중3',ic:'💪',lessons:[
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
  {f:'They must wears uniforms.',w:2,r:'wear',e:'must 뒤 동사원형'}]},
 {id:'n1',open:1,t:'부탁 · 허락 (공손하게)',card:[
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
{t:'과거분사',lv:'중1~2',ic:'🧩',lessons:[
 {id:'v1',t:'과거분사 만들기 (-ed)',card:[
  ['과거분사(p.p.) = 동사의 세 번째 모양','동사는 원형 – 과거 – 과거분사 세 가지 모양이 있어요. 규칙 동사는 과거와 과거분사가 똑같이 -ed 예요.','play – played – played|놀다 – 놀았다 – 논(놀아진)','open – opened – opened|열다 – 열었다 – 열린'],
  ['-ed 붙이는 규칙','① 대부분 +ed(walked) ② e 로 끝나면 +d(liked) ③ 자음+y 는 y→ied(studied) ④ 짧은 모음+자음 하나면 자음 하나 더(stopped)','cry – cried – cried|울다','plan – planned – planned|계획하다']],
 qs:[
  {c:'clean – cleaned – ___',o:['cleaned','cleaning','cleant'],e:'규칙 동사는 과거분사도 -ed: cleaned'},
  {c:'study – studied – ___',o:['studied','studyed','studing'],e:'자음 + y 는 y 를 i 로 바꾸고 -ed: studied'},
  {c:'stop – stopped – ___',o:['stopped','stoped','stopping'],e:'짧은 모음 + 자음 하나(stop)는 p 를 하나 더: stopped'},
  {c:'love – loved – ___',o:['loved','loveed','loving'],e:'e 로 끝나면 -d 만: loved'},
  {k:'The window is closed.',o:['창문이 닫혀 있다','창문을 닫는다','창문을 닫을 것이다'],e:'closed(과거분사) = 닫힌, 닫혀 있는'},
  {f:'The shop is open and the lights are turn on.',w:8,r:'turned',e:'are + 과거분사 turned (켜져 있다)'}]},
 {id:'v2',t:'불규칙 과거분사',card:[
  ['모양이 바뀌는 동사','-ed 가 아니라 모양이 바뀌는 동사는 외워야 해요. 세 가지 모두 같은 것(A-A-A), 과거와 과거분사가 같은 것(A-B-B), 셋 다 다른 것(A-B-C)이 있어요.','cut – cut – cut|자르다 (A-A-A)','make – made – made|만들다 (A-B-B)','write – wrote – written|쓰다 (A-B-C)'],
  ['자주 나오는 A-B-C','eat – ate – eaten, see – saw – seen, go – went – gone, do – did – done, take – took – taken, break – broke – broken, speak – spoke – spoken','I have seen that movie.|나는 그 영화를 본 적이 있어.','The vase is broken.|꽃병이 깨져 있어.']],
 qs:[
  {c:'write – wrote – ___',o:['written','wrote','writed'],e:'write 는 A-B-C: wrote – written'},
  {c:'eat – ate – ___',o:['eaten','ate','eated'],e:'eat – ate – eaten'},
  {c:'buy – bought – ___',o:['bought','buyed','buyen'],e:'buy 는 A-B-B: bought – bought'},
  {c:'put – put – ___',o:['put','putted','puten'],e:'put 은 A-A-A: 셋 다 put'},
  {f:'Have you ever went to Jeju Island?',w:3,r:'been',e:'"가 본 적 있니?"는 Have you ever been to …? (go – went – gone, 경험은 been)'},
  {f:'This letter was wrote by my grandma.',w:3,r:'written',e:'was + 과거분사 written'},
  {s:'I have done my homework.',ko:'나는 숙제를 다 했어.',x:['did'],e:'have + 과거분사 done (do – did – done)'}]},
 {id:'v3',t:'명사 꾸미기 (~된 · ~진)',card:[
  ['과거분사 = "~된, ~진"','과거분사는 형용사처럼 명사를 꾸밀 수 있어요. "당한 쪽, 이미 된 것"을 말해요.','a broken window|깨진 창문','fallen leaves|떨어진 나뭇잎'],
  ['혼자면 앞, 말이 붙으면 뒤','과거분사 한 낱말이면 명사 앞에, 다른 말이 붙어 길어지면 명사 뒤에 와요.','a used car|중고차(사용된 차)','a car made in Korea|한국에서 만들어진 차','The boy called Minho is my friend.|민호라고 불리는 그 소년은 내 친구야.']],
 qs:[
  {c:'Look at the ___ cup. Be careful!',o:['broken','breaking','break'],e:'컵이 "깨진" 것 → 과거분사 broken'},
  {c:'I like ___ eggs for breakfast.',o:['boiled','boiling','boil'],e:'"삶아진" 달걀 → boiled eggs'},
  {c:'This is a picture ___ by my brother.',o:['painted','painting','paints'],e:'형이 "그린(그려진)" 그림 → painted by my brother'},
  {k:'She found her lost dog.',o:['그녀는 잃어버린 개를 찾았다','그녀는 개를 잃어버렸다','그녀의 개가 그녀를 찾았다'],e:'lost(과거분사) dog = 잃어버린 개'},
  {f:'He read a book write in English.',w:4,r:'written',e:'영어로 "쓰인" 책 → a book written in English'},
  {s:'They sell cars made in Korea.',ko:'그들은 한국에서 만든 차를 팔아.',x:['making'],e:'말이 붙은 과거분사(made in Korea)는 명사 뒤'}]},
 {id:'v4',t:'-ing 일까, 과거분사일까?',card:[
  ['하는 쪽은 -ing, 당하는 쪽은 과거분사','현재분사(-ing)는 "~하는, ~하고 있는", 과거분사는 "~된, ~당한" 이에요.','a sleeping baby|자고 있는 아기','a stolen bike|도둑맞은 자전거'],
  ['감정은 사람이 느끼면 과거분사','surprise·bore·excite 같은 감정 동사는 사람이 그 감정을 느끼면 과거분사, 감정을 주는 것이면 -ing.','I was surprised.|나는 놀랐어.','The news was surprising.|그 소식은 놀라웠어.']],
 qs:[
  {c:'Who is the ___ girl over there?',o:['dancing','danced','dance'],e:'소녀가 "춤추고 있는" → dancing'},
  {c:'The police found the ___ money.',o:['stolen','stealing','steal'],e:'돈이 "도둑맞은" → stolen'},
  {c:'I was ___ to hear the news.',o:['surprised','surprising','surprise'],e:'내가 놀람을 느낌 → surprised'},
  {c:'The movie was really ___.',o:['boring','bored','bore'],e:'영화가 지루함을 줌 → boring'},
  {f:'Don\'t wake up the slept baby.',w:4,r:'sleeping',e:'아기가 "자고 있는" → sleeping baby'},
  {k:'There was a crying boy in the park.',o:['공원에 울고 있는 소년이 있었다','공원에서 소년이 울게 되었다','공원에 소년을 울린 사람이 있었다'],e:'crying boy = 울고 있는 소년'}]},
 {id:'vq1',t:'과거분사 퀴즈',quiz:true,from:['v1','v2','v3','v4'],qs:[
  {c:'go – went – ___',o:['gone','goed','went'],e:'go – went – gone'},
  {c:'The ___ leaves covered the road.',o:['fallen','falling','fall'],e:'이미 "떨어진" 나뭇잎 → fallen'},
  {f:'I am very interesting in science.',w:3,r:'interested',e:'내가 흥미를 느낌 → interested'}]}
]},
{t:'수동태',lv:'중2~3',ic:'🔄',lessons:[
 {id:'p1',t:'be + 과거분사 (~되다 · ~받다)',card:[
  ['수동태 = be동사 + 과거분사','주어가 직접 하지 않고 "당하는" 쪽일 때 써요. ~되다, ~받다, ~당하다.','English is spoken in many countries.|영어는 많은 나라에서 쓰여.','The window was broken.|창문이 깨졌어.'],
  ['be동사는 주어와 때에 맞춰요','현재 am·is·are, 과거 was·were. 과거분사는 그대로: make → made, write → written, clean → cleaned','These cookies are made by my dad.|이 쿠키들은 아빠가 만든 거야.','The letters were written in 1950.|그 편지들은 1950년에 쓰였어.']],
 qs:[
  {c:'This room ___ every day.',o:['is cleaned','cleans','is cleaning'],e:'방은 청소"되는" 쪽 → is cleaned'},
  {c:'The cake was ___ by my sister.',o:['made','make','making'],e:'was + 과거분사 made'},
  {c:'These pictures ___ taken last year.',o:['were','was','are'],e:'주어가 여럿 + last year(과거) → were'},
  {f:'The song is love by many people.',w:3,r:'loved',e:'be + 과거분사: is loved'},
  {k:'The bridge was built in 2010.',o:['그 다리는 2010년에 지어졌다','그 다리는 2010년에 지었다','그 다리를 2010년에 지을 것이다'],e:'was built = 지어졌다'},
  {s:'The door was opened.',ko:'문이 열렸어.',x:['opens'],e:'was + 과거분사'}]},
 {id:'p2',t:'by + 하는 사람 · 바꿔 쓰기',card:[
  ['누가 했는지는 by ~','by 뒤에는 목적격(me·him·her·us·them)이 와요. 누가 했는지 몰라도 되면 빼요.','The picture was painted by him.|그 그림은 그가 그렸어.','My bike was stolen.|내 자전거를 도둑맞았어.'],
  ['능동 → 수동 바꾸기','① 목적어를 주어로 ② 동사를 be + 과거분사로 ③ 원래 주어는 by + 목적격','Tom broke the vase. → The vase was broken by Tom.|톰이 꽃병을 깼다 → 꽃병이 톰에 의해 깨졌다']],
 qs:[
  {c:'This book was written ___ a famous writer.',o:['by','of','to'],e:'하는 사람은 by ~'},
  {c:'The dog was found by ___.',o:['them','they','their'],e:'by 뒤에는 목적격 them'},
  {c:'Mina cleaned the room. → The room ___ by Mina.',o:['was cleaned','cleaned','is cleaning'],e:'과거(cleaned) → was cleaned'},
  {f:'The cake was eaten by he last night.',w:5,r:'him',e:'by 뒤에는 목적격 him'},
  {k:'The tree was planted by my grandpa.',o:['그 나무는 할아버지가 심으셨다','할아버지가 나무에 심어지셨다','할아버지는 나무를 심으실 것이다'],e:'수동태를 우리말로는 "누가 ~했다"로 옮겨도 돼요.'},
  {s:'The window was broken by Jun.',ko:'창문은 준이 깼어.',x:['broke'],e:'was broken by + 하는 사람'}]},
 {id:'p3',t:'부정문 · 의문문 · 조동사 수동태',card:[
  ['부정문·의문문','부정은 be동사 뒤에 not, 물어볼 때는 be동사를 맨 앞으로.','The room was not cleaned.|방이 청소되지 않았어.','Was this photo taken in Jeju?|이 사진은 제주에서 찍혔어?'],
  ['조동사 + be + 과거분사','will·can·must·should 뒤에는 be 를 그대로 써요.','The party will be held tomorrow.|파티는 내일 열릴 거야.','Stars can be seen at night.|별은 밤에 볼 수 있어.']],
 qs:[
  {c:'The homework ___ finished yet.',o:['is not','does not','not is'],e:'수동태 부정: be동사 + not'},
  {c:'___ this cake made by your mom?',o:['Was','Did','Does'],e:'수동태 의문문은 be동사를 맨 앞에'},
  {c:'The new library will ___ next year.',o:['be built','built','is built'],e:'will 뒤 be + 과거분사'},
  {f:'This rule must is kept.',w:3,r:'be',e:'조동사 뒤에는 be 그대로: must be kept'},
  {k:'The game can be played by two people.',o:['그 게임은 두 사람이 할 수 있다','두 사람이 그 게임을 했다','그 게임은 두 사람이 해야 한다'],e:'can be played = 할 수 있다(놀이가 될 수 있다)'},
  {s:'Was the letter sent yesterday?',ko:'그 편지는 어제 보내졌어?',x:['Did'],e:'Was + 주어 + 과거분사 ~?'}]},
 {id:'p4',t:'by 말고 다른 전치사 (중3)',card:[
  ['자주 나오는 짝','be interested in (~에 관심이 있다), be filled with (~로 가득 차다), be covered with (~로 덮여 있다), be known to (~에게 알려져 있다)','I am interested in music.|나는 음악에 관심이 있어.','The mountain is covered with snow.|산이 눈으로 덮여 있어.'],
  ['be made of / from','모양을 보면 재료가 보이면 of, 재료가 바뀌어 안 보이면 from','This table is made of wood.|이 탁자는 나무로 만들어졌어.','Cheese is made from milk.|치즈는 우유로 만들어.']],
 qs:[
  {c:'She is interested ___ science.',o:['in','by','with'],e:'be interested in'},
  {c:'The box was filled ___ toys.',o:['with','of','to'],e:'be filled with'},
  {c:'Butter is made ___ milk.',o:['from','of','by'],e:'우유가 버터로 바뀌어 안 보임 → from'},
  {f:'The singer is known by everyone.',w:4,r:'to',e:'be known to = ~에게 알려져 있다'},
  {k:'The ground was covered with leaves.',o:['땅이 나뭇잎으로 덮여 있었다','땅이 나뭇잎을 덮었다','나뭇잎이 땅에 의해 덮였다'],e:'be covered with = ~로 덮여 있다'},
  {s:'This chair is made of wood.',ko:'이 의자는 나무로 만들어졌어.',x:['from'],e:'나무가 그대로 보임 → of'}]},
 {id:'pq1',t:'수동태 퀴즈',quiz:true,from:['p1','p2','p3','p4','v1','v2','v3','v4'],qs:[
  {c:'Many trees ___ by the strong wind yesterday.',o:['were cut down','cut down','are cutting down'],e:'나무가 "베어진" 쪽 + yesterday → were cut down'},
  {c:'The concert will ___ on Friday.',o:['be held','held','be holding'],e:'will be + 과거분사'}]}
]},
{t:'관계대명사',lv:'중2~3',ic:'🔗',lessons:[
 {id:'r1',t:'who · which (주격)',card:[
  ['관계대명사 = 두 문장을 잇는 말','앞의 명사를 뒤에서 꾸며 줘요. 사람이면 who, 사물·동물이면 which, 둘 다 that 도 돼요.','I have a friend who lives in Busan.|나는 부산에 사는 친구가 있어.','This is the bus which goes to the zoo.|이건 동물원에 가는 버스야.'],
  ['두 문장 합치기','I have a friend. + He lives in Busan. → He 대신 who 를 넣어 이어요. who 뒤 동사는 앞 명사에 맞춰요.','The boy who plays soccer is Jun.|축구하는 남자아이는 준이야.']],
 qs:[
  {c:'I have a friend ___ lives in Busan.',o:['who','which','what'],e:'앞 말이 사람(a friend) → who'},
  {c:'This is the bus ___ goes to the zoo.',o:['which','who','whose'],e:'앞 말이 사물(the bus) → which'},
  {c:'The girl who ___ next to me is Mina.',o:['sits','sit','sitting'],e:'who 가 가리키는 the girl 이 한 명 → sits'},
  {f:'I know a man which can speak five languages.',w:4,r:'who',e:'사람(a man) → who'},
  {k:'The cat that is sleeping on the sofa is mine.',o:['소파에서 자고 있는 고양이는 내 고양이다','고양이가 소파에서 자는 것은 내 것이다','내 고양이는 소파에서 잘 것이다'],e:'that is sleeping on the sofa 가 the cat 을 꾸며요.'},
  {s:'She is the teacher who helped me.',ko:'그녀는 나를 도와준 선생님이야.',x:['which'],e:'사람(the teacher) → who'}]},
 {id:'r2',t:'목적격 · 빼도 되는 관계대명사',card:[
  ['목적격 관계대명사','관계대명사 뒤에 "주어 + 동사"가 오면 목적격이에요. 사람 who(m), 사물 which, 둘 다 that.','This is the cake which my mom made.|이건 엄마가 만든 케이크야.','He is the boy who(m) I met yesterday.|그는 내가 어제 만난 남자아이야.'],
  ['목적격은 빼도 돼요','The movie (that) I saw was great. 처럼 빼도 뜻이 같아요. 주격(who lives …)은 빼면 안 돼요.','The song I like is on the radio.|내가 좋아하는 노래가 라디오에 나와.']],
 qs:[
  {c:'This is the bag ___ I bought yesterday.',o:['which','who','whose'],e:'사물(the bag) + I bought → 목적격 which'},
  {c:'The man ___ we met at the park was kind.',o:['whom','which','what'],e:'사람(the man) + we met → 목적격 whom(who 도 돼요)'},
  {c:'Is this the key ___ you lost?',o:['that','who','what'],e:'사물(the key) + you lost → that(which)'},
  {f:'The doll which she made are cute.',w:5,r:'is',e:'꾸미는 말을 빼면 The doll is cute. 인형이 하나 → is'},
  {k:'The pizza we ordered was cold.',o:['우리가 주문한 피자는 식어 있었다','우리는 차가운 피자를 주문했다','피자를 주문해서 추웠다'],e:'we ordered 앞에 that 이 빠졌어요: 우리가 주문한 피자'},
  {s:'This is the dog I found.',ko:'이게 내가 찾은 개야.',x:['who'],e:'목적격 that 이 빠진 문장'}]},
 {id:'r3',t:'whose · that 을 쓰는 경우',card:[
  ['whose = 그 사람(것)의','소유를 이어요. whose 뒤에는 바로 명사가 와요.','I have a friend whose dad is a pilot.|나는 아빠가 조종사인 친구가 있어.','This is the house whose roof is red.|이건 지붕이 빨간 집이야.'],
  ['that 을 주로 쓰는 경우','앞에 the only · the first · 최상급 · all · -thing 이 있으면 that 을 주로 써요.','He is the only boy that can solve it.|그는 그걸 풀 수 있는 유일한 남자아이야.','Tell me everything that you know.|네가 아는 걸 전부 말해 줘.']],
 qs:[
  {c:'I met a girl ___ sister is a singer.',o:['whose','who','which'],e:'그녀의 언니 → whose + 명사'},
  {c:'He has a dog ___ name is Max.',o:['whose','which','who'],e:'개의 이름 → whose name'},
  {c:'She is the first student ___ came to school.',o:['that','which','whose'],e:'the first 가 있으면 that'},
  {f:'I know a boy who father is a cook.',w:4,r:'whose',e:'그의 아버지 → whose father'},
  {k:'This is the best movie that I have ever seen.',o:['이건 내가 본 영화 중 가장 좋은 영화다','이건 내가 본 가장 좋은 영화가 아니다','나는 이 영화를 가장 먼저 봤다'],e:'최상급 the best + that'},
  {s:'I have a friend whose mom is a teacher.',ko:'나는 엄마가 선생님인 친구가 있어.',x:['who'],e:'친구의 엄마 → whose mom'}]},
 {id:'r4',t:'what (~하는 것)',card:[
  ['what = ~하는 것','what 은 앞에 꾸밀 명사가 없어요. the thing which 와 뜻이 같아요.','What I want is a new phone.|내가 원하는 것은 새 폰이야.','I can\'t believe what he said.|나는 그가 한 말을 믿을 수 없어.'],
  ['that 이냐 what 이냐','앞에 명사가 있으면 that(which), 없으면 what.','This is the bag that I wanted.|이게 내가 갖고 싶던 가방이야.','This is what I wanted.|이게 내가 갖고 싶던 거야.']],
 qs:[
  {c:'___ I need is some rest.',o:['What','That','Which'],e:'앞 명사 없이 "내가 필요한 것" → What'},
  {c:'Show me ___ you bought.',o:['what','that','who'],e:'앞 명사 없음 → what(네가 산 것)'},
  {c:'This is the cap ___ I lost.',o:['that','what','who'],e:'앞에 명사(the cap)가 있으니 that'},
  {f:'I like the song what you sang.',w:4,r:'that',e:'앞에 명사(the song)가 있으면 that(which)'},
  {k:'What she said made me happy.',o:['그녀가 한 말이 나를 기쁘게 했다','그녀는 무엇이 나를 기쁘게 하는지 말했다','그녀는 기쁘다고 말했다'],e:'What she said = 그녀가 한 말'},
  {s:'That is what I mean.',ko:'그게 내가 하려는 말이야.',x:['which'],e:'what I mean = 내가 뜻하는 것'}]},
 {id:'rq1',t:'관계대명사 퀴즈',quiz:true,from:['r1','r2','r3','r4'],qs:[
  {c:'The students ___ won the contest were happy.',o:['who','which','whose'],e:'사람 + 동사(won) → 주격 who'},
  {c:'Look at the tree ___ leaves are yellow.',o:['whose','which','what'],e:'나무의 잎 → whose leaves'}]}
]},
{t:'총정리',lv:'중1~3',ic:'🏆',lessons:[
 {id:'z1',t:'총정리 퀴즈',quiz:true,from:['m1','m2','m3','m4','n1','n2','n3','n4','a1','a2','a3','a4','d1','d2','d3','d4','t1','t2','t3','t4','i1','i2','i3','i4','r1','r2','r3','r4','p1','p2','p3','p4'],n:20,qs:[
  {c:'You ___ be hungry. You just had dinner!',o:['can\'t','must','should'],e:'방금 저녁을 먹었으니 "배고플 리 없다"'},
  {c:'She speaks English ___ than her brother.',o:['better','gooder','more well'],e:'well 의 비교급 better'},
  {f:'He was very exciting about the trip.',w:3,r:'excited',e:'사람이 신남을 느낌 → excited'}]}
]}
]};