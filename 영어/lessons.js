// 솔솔학습(영어) 코스. 단원마다 words: [영어, 뜻, 그림 이모지], sents: [영어 문장(단어는 띄어쓰기로 나뉜 조각), 뜻]
// 단원 하나 = 레슨 4개(낱말 1·낱말 2·문장·복습). 레슨 구성은 ../common/lang.js 가 만든다.
window.LANG_CFG={
  key:'eng', game:'english', name:'영어', title:'솔솔학습(영어)', tts:'en-US', bg:'#EAF4FB', accent:'#2E9BD6', accentDeep:'#1D74A6',
  units:[
    {t:'인사', ic:'👋',
      words:[['hello','안녕하세요','👋'],['hi','안녕','🙋'],['goodbye','잘 가요','👋'],['thank you','고마워요','🙏'],['sorry','미안해요','😢'],['yes','네','⭕'],['no','아니요','❌'],['please','부탁해요','🤲']],
      sents:[['Good morning','좋은 아침이에요'],['Nice to meet you','만나서 반가워요'],['How are you','어떻게 지내요'],['I am fine','저는 잘 지내요'],['See you tomorrow','내일 봐요']]},
    {t:'가족', ic:'👨‍👩‍👧',
      words:[['mom','엄마','👩'],['dad','아빠','👨'],['grandma','할머니','👵'],['grandpa','할아버지','👴'],['baby','아기','👶'],['family','가족','👨‍👩‍👧'],['brother','남자 형제(오빠·형·남동생)','👦'],['sister','여자 형제(언니·누나·여동생)','👧']],
      sents:[['This is my mom','이분은 우리 엄마예요'],['I love my family','나는 우리 가족을 사랑해요'],['My dad is tall','우리 아빠는 키가 커요'],['The baby is sleeping','아기가 자고 있어요']]},
    {t:'음식', ic:'🍎',
      words:[['apple','사과','🍎'],['bread','빵','🍞'],['milk','우유','🥛'],['water','물','💧'],['rice','밥','🍚'],['egg','달걀','🥚'],['juice','주스','🧃'],['cake','케이크','🍰']],
      sents:[['I like apples','나는 사과를 좋아해요'],['I eat bread','나는 빵을 먹어요'],['The cake is sweet','케이크가 달아요'],['I drink milk','나는 우유를 마셔요']]},
    {t:'동물', ic:'🐶',
      words:[['dog','개','🐶'],['cat','고양이','🐱'],['bird','새','🐦'],['fish','물고기','🐟'],['rabbit','토끼','🐰'],['bear','곰','🐻'],['lion','사자','🦁'],['monkey','원숭이','🐵']],
      sents:[['I have a dog','나는 개를 키워요'],['The cat is small','고양이는 작아요'],['Birds can fly','새는 날 수 있어요'],['The bear is big','곰은 커요'],['I like rabbits','나는 토끼를 좋아해요']]},
    {t:'숫자와 색', ic:'🌈',
      words:[['one','하나','1️⃣'],['two','둘','2️⃣'],['three','셋','3️⃣'],['four','넷','4️⃣'],['five','다섯','5️⃣'],['red','빨간색','🔴'],['blue','파란색','🔵'],['yellow','노란색','🟡'],['green','초록색','🟢']],
      sents:[['I have two cats','나는 고양이가 두 마리 있어요'],['The apple is red','사과는 빨간색이에요'],['The sky is blue','하늘은 파란색이에요'],['I see three birds','새 세 마리가 보여요']]},
    {t:'하루', ic:'🏫',
      words:[['school','학교','🏫'],['friend','친구','🧑‍🤝‍🧑'],['book','책','📕'],['eat','먹다','🍽️'],['go','가다','🚶'],['play','놀다','⚽'],['sleep','자다','😴'],['read','읽다','📖']],
      sents:[['I go to school','나는 학교에 가요'],['I play with my friend','나는 친구와 놀아요'],['I read a book','나는 책을 읽어요'],['I sleep at night','나는 밤에 자요'],['I wake up early','나는 일찍 일어나요']]}
  ]
};
