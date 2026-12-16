/* ------------------------------------------------------------------
   Game content in Japanese and Simplified Chinese. English lives in logic.js itself.
   applyLang() copies the right language into WANTOK, BOSSES, MARKETS, KAIKAI, PMV_EVENTS, REGIONS,
   LEVELS, HANDS and SUITS, keeping an English snapshot so you can always switch back.
   Money in texts is written $n and drawn as pig tusks.
------------------------------------------------------------------- */
const DT = { ja: {}, zh: {} };

DT.ja.wantok = {
  kundu: { text: '倍率+4。カードを1枚だけ出すとチップ+30。', quip: 'クンドゥ太鼓より声が大きい。', shouts: ['太鼓がわたしに嫉妬してる！', 'これでも小声だよ。', 'ワニだって止まって聞くんだ。'] },
  kumul: { text: '得点したAごとに倍率+6。得点したJ・Q・Kごとにチップ+10。', quip: '羽根飾りにも専用の席が要る。', shouts: ['羽根に気をつけて！', 'うしろに立たないで。幅が広いの。', 'これは小さいほうの頭飾りだよ。'] },
  kokonas: { text: '得点したGadenごとに倍率+3。毎ラウンド後に$1。', quip: '木陰に座って手柄を取る。', shouts: ['あれはわたしが植えた。頭の中で。', '木陰もリーダーシップのうち。', '畑は勝手に育つ。わたしは監督係。'] },
  famili: { text: '同じ数字のペア以上を含むと倍率+8。ほかのガイド1人につきチップ+8。', quip: 'いとこを14人全員連れてきた。', shouts: ['いとこたち、並んで！', 'それならいとこがいるよ。', 'ここにいる人はみんな親戚。'] },
  mumu: { text: 'フラッシュとフルハウスは倍率×2。ストレートはチップ+30。', quip: '石を守る。何も分けない。', shouts: ['石にさわらないで！', 'まだできてない。いつもまだ。', 'わたしが言うまでムームーは開けないよ。'] },
  singsing: { text: '5枚出すとチップ+60。捨て札するたびに$1。', quip: '3日間練習した。あと3日は踊る。', shouts: ['最初からもう一回！', '羽根がウォーミングアップ中。', '待って、2番があるんだ。'] },
  kaukau: { text: '山札の残り1枚につきチップ+1。得点した2・3・4・5ごとに倍率+2。', quip: 'さつまいもについて熱く語る。', shouts: ['カウカウは付け合わせじゃない！', 'じいさんもカウカウを食べてた。敬意を。', 'この匂い？ これがリーダーシップ。'] },
  saksak: { text: '残り捨て札1回につきチップ+20。使わなかったハンドはラウンド後に1つにつき$1。', quip: '貝殻を数える守銭奴のように捨て札を数える。', shouts: ['捨て札はとっておく。全部とっておく。', 'すねる理由になるカードは捨てるな。', 'ごちそうのために取っておく。次のごちそう。'] },
  tackle: { text: 'ラウンド最後のハンドは倍率×2。ハイカード1枚だけならチップ+25。', quip: '最後の1分だけ目を覚ます。', shouts: ['ここからがわたしの1分！', 'いままでストレッチしてただけ。', '審判、ひとこといいかな。'] },
  lakatoi: { text: '手札上限+1。毎ラウンド後に$1。', quip: 'その船には、いつもカード1枚分の空きがある。', shouts: ['もう1枚乗れるよ！', '海は道。わたしはゆっくり運転する。', '積み荷は無事。積み荷はいつも無事。'] },
  kopi: { text: '毎ラウンド ハンド+1。残りハンドが3以上ならチップ+20。', quip: 'コーヒー9杯目。手が震えてる、いい意味で。', shouts: ['あと1杯で全部説明できる。', '震えてるのは世界のほう。', '10杯目。最高の気分。'] },
  toksave: { text: '毎ラウンド 捨て札+1。利息の上限が$5から$8に上がる。', quip: '何でも知っている。2回言う。', shouts: ['それならもう知ってた。', 'さっきも言ったし、その前も言った。', 'ゆっくり3回説明するね。'] },
  kina: { text: '毎ラウンド後に$3。得点したPikごとにチップ+15。', quip: 'ちょっとした手数料をとる。いつもちょっと。', shouts: ['ちょっとした手数料。ほんのちょっと。', '貝殻は積もるものさ。', 'キナも貝殻も敬意も受け付けます。'] },
  panpaip: { text: 'ストレートは倍率+8。得点したカードごとに倍率+1。', quip: '1日じゅう、同じ曲を音階で吹く。', shouts: ['聞いて：笛が順番に並んでる。', '小さい笛、大きい笛、大きな気持ち。', '曲はひとつ。ひとつで十分。'] },
  sakkol: { text: '得点したPisごとにチップ+15。3枚以下で出すと倍率+5。', quip: '魚に口笛を吹く。魚は困っている。', shouts: ['おいで、魚、おいで！', '一度サメを呼んだら、謝られた。', '魚はわたしの声を知ってる。無視するけど。'] },
  riif: { text: '捨て札置き場のカード1枚につきチップ+2。フラッシュはチップ+25。', quip: 'ゆっくり、カラフル、魚にとても過保護。', shouts: ['何でもゆっくり育つ。わたしは遅くない。', '魚にも権利がある。', '色は生き方。'] },
  kanu: { text: 'たどり着いた市場1つにつき倍率+1。4枚以上出すとチップ+20。', quip: '川は長い。話も長い。', shouts: ['川がわたしに話をしてくれた。', 'もうすぐ着く。いや、まだ着かない。', '漕げ、漕げ、カードはやってくる。'] },
  tapa: { text: 'ワンペアとツーペアはチップ+20。得点した7ごとに倍率+7。', quip: '身につけるものは全部おそろい。全部。', shouts: ['帽子とベルトがおそろいなの、見て。', '柄は個性。', '持ち物にはみんな双子がいる。'] },
  muruk: { text: '得点したHantaごとに倍率+4。スリーカードは倍率+8。', quip: '先に蹴る。質問はあと。鳥である。', shouts: ['走ってない、素早く移動してるだけ。', 'いまのは警告の蹴り。', 'わたしは鳥で、怒っている。'] },
  trikangaru: { text: '手札に残ったカード1枚につき倍率+1。手札上限+1。', quip: 'ぶらさがっているだけで報酬をもらう。', shouts: ['ぶらさがるのも技術。', '落ちたんじゃない。降りたの。', 'ここなら誰にも見えない。'] },
  karkar: { text: '毎ラウンド最初のハンドはチップ+40。ツーペアは倍率+6。', quip: '朝からゴロゴロ。ここぞで噴火。', shouts: ['煙は気にしないで。', 'いまはゴロゴロしてるだけ。いまはね。', '大丈夫、制御できてる。だいたい。'] },
  wev: { text: 'このラウンドで出したハンド1つにつき倍率+2。毎ラウンド 捨て札+1。', quip: 'テーブルで波乗り。頼まれてもいないのに。', shouts: ['波に乗れ！', '大きいのが来る。大きい、大きいのが。', '波が来た。テーブルは水じゃないけど。'] },
  lepei: { text: '何もしない。売っても0。席をふさいでいるだけ。', quip: '市場に来て、座った。', shouts: ['ぐう。わたしの番？', '席を支えてるの。', '誰にも頼まれてない。それが好き。'] },
};
DT.zh.wantok = {
  kundu: { text: '倍率 +4。只打出一张牌时筹码 +30。', quip: '说话比昆杜鼓还响。', shouts: ['鼓都嫉妒我！', '这已经是我小声说话了。', '连鳄鱼都停下来听。'] },
  kumul: { text: '每张计分的 A 倍率 +6。每张计分的 J、Q、K 筹码 +10。', quip: '羽毛头饰要单独占一个座位。', shouts: ['小心羽毛！', '别站我后面，我很宽。', '这是我的小头饰。'] },
  kokonas: { text: '每张计分的 Gaden 倍率 +3。每回合结束得 $1。', quip: '坐在树荫下，功劳都算自己的。', shouts: ['那是我种的。在脑子里种的。', '乘凉也是一种领导力。', '菜园自己会长，我负责监督。'] },
  famili: { text: '牌里有对子或更好的同点数牌型时倍率 +8。你每多一位向导筹码 +8。', quip: '把十四个表亲全带来了。', shouts: ['表亲们，排好队！', '这事我有个表亲能办。', '这里每个人都是我亲戚。'] },
  mumu: { text: '同花和葫芦倍率 ×2。顺子筹码 +30。', quip: '守着烤石，什么都不分。', shouts: ['别碰石头！', '还没好。永远都还没好。', '我不说开，谁也不许打开 mumu。'] },
  singsing: { text: '打出 5 张牌时筹码 +60。每次弃牌得 $1。', quip: '排练了三天，还要再表演三天。', shouts: ['从头再来一遍！', '羽毛在热身。', '等等，还有第二段。'] },
  kaukau: { text: '抽牌堆每剩一张筹码 +1。每张计分的 2、3、4、5 倍率 +2。', quip: '对红薯有很多大声的意见。', shouts: ['红薯可不是配菜！', '我爷爷也吃红薯。尊重一点。', '闻到了吗？这就是领导力。'] },
  saksak: { text: '每剩一次弃牌筹码 +20。回合结束时每剩一次出牌多得 $1。', quip: '数弃牌就像守财奴数贝壳。', shouts: ['弃牌留着，什么都留着。', '能让你生闷气的牌，千万别扔。', '留着办宴席。下一次宴席。'] },
  tackle: { text: '每回合最后一手倍率 ×2。只有一张高牌时筹码 +25。', quip: '最后一分钟才醒过来。', shouts: ['现在是我的一分钟！', '我刚才只是在热身。', '裁判，我想说两句。'] },
  lakatoi: { text: '手牌上限 +1。每回合结束得 $1。', quip: '船上总能再多装一张牌。', shouts: ['还能再上一张！', '海就是路，我开得很慢。', '货物没事。货物永远没事。'] },
  kopi: { text: '每回合出牌 +1。剩余出牌 3 次以上时筹码 +20。', quip: '第九杯咖啡。手在抖，是好的那种抖。', shouts: ['再来一杯，我就能解释一切。', '我没抖，是世界在抖。', '第十杯。感觉棒极了。'] },
  toksave: { text: '每回合弃牌 +1。利息上限从 $5 提高到 $8。', quip: '什么都知道，还要说两遍。', shouts: ['这我早就知道了。', '我刚才说过了，之前也说过。', '我慢慢说，说三遍。'] },
  kina: { text: '每回合结束得 $3。每张计分的 Pik 筹码 +15。', quip: '收一点点手续费。永远是一点点。', shouts: ['一点点手续费，非常少。', '贝壳会越攒越多的，朋友。', '收基那，收贝壳，也收尊重。'] },
  panpaip: { text: '顺子倍率 +8。每张计分的牌倍率 +1。', quip: '一整天只吹一首曲子，一级一级往上吹。', shouts: ['听：笛子是按顺序排的。', '小笛子，大笛子，大感情。', '一首曲子就够了。'] },
  sakkol: { text: '每张计分的 Pis 筹码 +15。打出 3 张或更少时倍率 +5。', quip: '对着鱼吹口哨，鱼不知道该怎么办。', shouts: ['来呀，鱼，来呀！', '我叫过一次鲨鱼，它还道了歉。', '鱼认得我的声音，只是不理我。'] },
  riif: { text: '弃牌堆每有一张牌筹码 +2。同花筹码 +25。', quip: '慢吞吞，五颜六色，特别护着鱼。', shouts: ['万物都慢慢长，我可不慢。', '鱼也有权利。', '颜色是一种生活方式。'] },
  kanu: { text: '每到过一个市场倍率 +1。打出 4 张或更多时筹码 +20。', quip: '河很长，故事也很长。', shouts: ['河给我讲了个故事。', '快到了。不，还没快到。', '划呀划，牌会来的。'] },
  tapa: { text: '一对和两对筹码 +20。每张计分的 7 倍率 +7。', quip: '身上穿戴的全都配套。全部。', shouts: ['看，我的帽子和腰带是一套的。', '花纹就是个性。', '我的东西都有双胞胎。'] },
  muruk: { text: '每张计分的 Hanta 倍率 +4。三条倍率 +8。', quip: '先踢再问。是一只鸟。', shouts: ['我不是跑，我是快速移动。', '刚才那是警告的一脚。', '我是一只鸟，而且我很生气。'] },
  trikangaru: { text: '手里每剩一张牌倍率 +1。手牌上限 +1。', quip: '挂在那儿就有工钱拿。', shouts: ['挂着也是一种本事。', '我不是掉下来，是降落。', '在这上面谁也看不见我。'] },
  karkar: { text: '每回合第一手筹码 +40。两对倍率 +6。', quip: '一早上都在轰隆隆，关键时刻才喷发。', shouts: ['别在意那些烟。', '我现在只是轰隆隆而已。', '一切尽在掌握。大概吧。'] },
  wev: { text: '本回合每已出一手倍率 +2。每回合弃牌 +1。', quip: '在牌桌上冲浪。根本没人请。', shouts: ['赶上这个浪！', '大浪要来了，好大的浪。', '浪来了。可牌桌不是水啊。'] },
  lepei: { text: '什么都不做，卖了也不值钱，只是占个座位。', quip: '来到市场，坐下了。', shouts: ['呼噜。轮到我了吗？', '我在给座位撑腰。', '没人叫我，我就喜欢这样。'] },
};

DT.ja.regions = { hailans: { en: '高地', text: 'ハイランドのBubu 1人につき倍率+1' }, momase: { en: 'モマセ', text: 'モマセのBubu 1人につきチップ+10' }, saut: { en: '南部', text: '南部のBubu 1人につき毎ラウンド後に豚の牙+1' }, ailans: { en: '島しょ', text: '島のBubu 2人で倍率×1.1、3人以上で×1.25' } };
DT.zh.regions = { hailans: { en: '高地', text: '每位高地 Bubu 倍率 +1' }, momase: { en: '莫马塞', text: '每位莫马塞 Bubu 筹码 +10' }, saut: { en: '南部', text: '每位南部 Bubu 每回合结束多得 1 根猪牙' }, ailans: { en: '岛屿', text: '两位岛屿 Bubu 倍率 ×1.1，三位以上 ×1.25' } };

DT.ja.kaikai = { sago: { en: 'サゴヤシのでんぷん', text: 'このラウンド ハンド+1。' }, kaukau: { en: 'さつまいも', text: 'このラウンド 捨て札+1。' }, kulau: { en: '青いココナッツ', text: '手札をまるごと無料で入れ替える。' }, mumu: { en: '石蒸し焼きのごちそう', text: '次のハンドは倍率×2。' } };
DT.zh.kaikai = { sago: { en: '西米淀粉', text: '本回合出牌 +1。' }, kaukau: { en: '红薯', text: '本回合弃牌 +1。' }, kulau: { en: '青椰子', text: '免费把整手牌换成新牌。' }, mumu: { en: '地炉烤石大餐', text: '下一手倍率 ×2。' } };

DT.ja.markets = [
  'ご近所の市場。値段はやさしく、人は少なめ。', '北のほう。みんな顔見知り。', '官庁街のそば。昼休みの公務員でにぎわう。', 'ホホラのはずれ。新しい小屋を、売り手たちは満杯にしたい。',
  '町のまんなか。朝早くから大にぎわい。', '海沿い。魚が上がる場所。', 'ハイウェイ沿い。町へ向かうPMVがここで止まる。', '一番大きな市場。モレスビーじゅうの人がここにいる。',
];
DT.zh.markets = [
  '社区小市场。价格亲民，人不多。', '北边。人人都互相认识。', '靠近政府机关。午休的公务员都来这里。', '在霍霍拉那边。新搭的棚子，摊主们都想把它摆满。',
  '在市中心。一大早就很热闹。', '在海边，鱼就是在这里上岸的。', '在公路边。进城的 PMV 都在这里停。', '最大的一个。莫尔斯比所有人都在这里。',
];
DT.ja.marketWord = '{short} 市場'; DT.zh.marketWord = '{short} 市场';

DT.ja.levels = ['朝', '午後', 'ボス']; DT.zh.levels = ['早上', '下午', '老板'];

DT.ja.bosses = {
  bkaukau: { role: 'さつまいも売り', text: '1トエアまで値切る。捨て札が1回少ない。', says: 'これが最安値。そして最高値でもある。', taunts: ['目標は300キナなのに、小銭しか持ってこなかったの？', '家に帰ってカウカウを食べて、明日また来な。', 'うちの孫のほうが上手。しかも4歳。'] },
  bpikjoe: { role: '豚売り', why: '脱走中', text: '豚が逃げ出した。Pikは得点しない。', says: '豚を見なかった？ でかいやつ。ジョーって呼ぶと来る。', taunts: ['自分の豚も見つけられない男に負けたね。', 'うちの豚のほうがまだ活躍した。逃げたけど。', '何か捕まえられるようになったら、また来な。'] },
  bambrela: { role: '傘売り', why: 'ずぶ濡れ', text: '雨の中、笑っているのは彼だけ。Hantaは濡れて得点しない。', says: '雨はわたしの親友。', taunts: ['傘を買うべきだったね。いいカードも。', '傘は10キナ。その下で泣けばいい。', '雨はやんだ。でも運は始まらなかった。'] },
  baibika: { role: '青菜売り', why: 'しおれた', text: '買う価値がある青菜はうちだけ、と言う。Gadenは得点しない。', says: 'あんたの青菜はくたびれてる。うちのは新鮮。', taunts: ['あんたの手札、うちの青菜より早くしおれた。', '新鮮な青菜、くたびれた客。', '何か植えてきな。そっちのほうが育つかも。'] },
  bolgeta: { role: '何でも屋', text: '彼女の屋台があなたの屋台まではみ出してくる。手札が1枚少ない。', says: 'ちょっとどいて。石けんを置く場所がいるの。', taunts: ['何でも売ってるけど、勝てる手札だけは売ってない。必要だったのにね。', 'どいて。次のお客さんのほうが上手。', '返品なし、交換なし、やり直しなし。…まあ、1回だけね。'] },
  bkapten: { role: '魚の親分', why: '売れない', text: 'コキで魚を売っていいのは彼だけ。Pisは得点しない。', says: 'わたしの魚。わたしの波止場。わたしのルール。', taunts: ['はるばるコキまで来て、魚に負けたね。', 'これはリリースだ。小さすぎる。', 'わたしの波止場、わたしのルール、あんたの負け。'] },
  bsikon: { role: 'スコーン売り', why: 'おつりなし', text: '小銭しか受け取らない。J・Q・Kは得点しない。', says: 'お札はだめ。小銭だけ。', taunts: ['小銭、小さな手札、小さな得点。', 'はい、スコーン。必要そうな顔してるよ。', 'いまの勝負、生焼けだったね。'] },
  bkwin: { role: '市場の女王', text: 'Gordonsは満員で、仕切っているのは彼女。捨て札なし。', says: 'ここのものは全部わたしを通る。', taunts: ['王冠まであと少し。でも「少し」は王冠じゃない。', 'Gordonsはあんたには大きすぎるよ、おちびさん。', 'モレスビーじゅうが見てた。全員ね。'] },
};
DT.zh.bosses = {
  bkaukau: { role: '卖红薯的', text: '每一分钱都要讨价还价。弃牌少一次。', says: '这是我的最低价，也是我的最高价。', taunts: ['目标三百基那，你就带了这点零钱？', '回家吃点红薯，明天再来。', '我孙子都比你打得好，他才四岁。'] },
  bpikjoe: { role: '卖猪的', why: '跑了', text: '他的猪跑了。Pik 不计分。', says: '有人看见一头猪吗？很大一头，叫它乔会答应。', taunts: ['你输给了一个连自己的猪都找不到的人。', '连我的猪都比你强，虽然它跑了。', '等你能抓住点什么再来吧。'] },
  bambrela: { role: '卖伞的', why: '淋湿了', text: '下雨了，只有他一个人在笑。Hanta 被淋湿，不计分。', says: '雨是我最好的朋友。', taunts: ['你该买把伞的，再买几张好牌。', '一把伞十基那，你可以躲在下面哭。', '雨停了，你的运气却没来。'] },
  baibika: { role: '卖青菜的', why: '蔫了', text: '说只有她的青菜才值得买。Gaden 不计分。', says: '你的菜蔫了，我的新鲜。', taunts: ['你的牌蔫得比我的菜还快。', '新鲜的青菜，蔫掉的玩家。', '去种点东西吧，说不定长得更好。'] },
  bolgeta: { role: '什么都卖', text: '她的摊子摆到你的摊子上来了。手牌少一张。', says: '让一让，我要地方放肥皂。', taunts: ['我什么都卖，就是不卖能赢的牌。你偏偏需要。', '让一让，下一位客人比你强。', '不退款，不退货，没有第二次机会。好吧，一次。'] },
  bkapten: { role: '鱼老大', why: '卖不掉', text: '在 Koki 只有他能卖鱼。Pis 不计分。', says: '我的鱼，我的码头，我的规矩。', taunts: ['大老远来到 Koki，结果输给了鱼。', '这条放回去，太小了。', '我的码头，我的规矩，你的失败。'] },
  bsikon: { role: '卖司康饼的', why: '找不开', text: '只收零钱。J、Q、K 不计分。', says: '不收大钞，只要零钱。', taunts: ['零钱，小牌，小分数。', '来，吃个司康饼。你看起来很需要。', '这一局，半生不熟。'] },
  bkwin: { role: '市场女王', text: 'Gordons 人山人海，由她说了算。不能弃牌。', says: '这里所有东西都要经过我。', taunts: ['离王冠就差一点。可差一点不是王冠。', 'Gordons 对你来说太大了，小家伙。', '整个莫尔斯比都看见了。所有人。'] },
};

DT.ja.pmv = {
  rodblok: { name: 'Rodblok（検問）', text: '若者たちが道をふさいで「通行料」を求めている。', choices: [{ label: '$3 払う' }, { label: '待つ', note: '次のラウンド ハンド-1' }] },
  pinat: { name: 'カイカイ売りの子ども', text: '子どもが窓の横を走りながら食べ物を売っている。', choices: [{ label: '$2 で1つ買う', note: 'カイカイをランダムに1つ' }, { label: 'いらない' }] },
  wantok: { name: 'Bubuが乗ってきた', text: '一族のBubuが乗りこんできて、案内してくれると言う。いとこも同じバスに乗っている。', choices: [{ label: '席を詰める', note: 'あなたといとこに、Bubuが1人ずつ無料' }, { label: '寝たふりをする' }] },
  bagarap: { name: 'PMVが故障', text: 'バスが壊れた。みんな降りて押す。', choices: [{ label: '押す', note: '次のラウンド 捨て札-1、運転手から$2' }, { label: '別のバスに乗る', note: '$2 かかる' }] },
  singsing: { name: '車内でシンシン', text: 'シンシン（歌と踊り）の一団が、太鼓と歌でバスをいっぱいにする。', choices: [{ label: '一緒に歌う', note: '次のラウンド ハンド+1' }, { label: '寝て過ごす', note: '次のラウンド 捨て札+1' }] },
  tusk: { name: '座席の下に何か', text: '座席の下を豚の牙が転がっている。', choices: [{ label: 'もらっておく', note: '+$2' }, { label: '運転手に渡す', note: '次のラウンド ハンド+1' }] },
};
DT.zh.pmv = {
  rodblok: { name: 'Rodblok（路障）', text: '几个年轻人把路堵住了，要收“过路费”。', choices: [{ label: '付 $3' }, { label: '等着', note: '下回合出牌 -1' }] },
  pinat: { name: '卖 kaikai 的小孩', text: '一个小孩跟着车窗跑，在卖吃的。', choices: [{ label: '$2 买一个', note: '随机一个 kaikai' }, { label: '不用了' }] },
  wantok: { name: '一位 Bubu 上车了', text: '家族里的一位 Bubu 挤上车，说要给你当向导。你的表亲也在这辆车上。', choices: [{ label: '挪个位置', note: '你和表亲各得一位免费 Bubu' }, { label: '假装睡觉' }] },
  bagarap: { name: 'PMV 坏了', text: '车坏了，大家都下去推车。', choices: [{ label: '推车', note: '下回合弃牌 -1，司机给你 $2' }, { label: '换一辆车', note: '花 $2' }] },
  singsing: { name: '车上的 Singsing', text: '一群 singsing（歌舞）表演者用鼓声和歌声把车塞满了。', choices: [{ label: '一起唱', note: '下回合出牌 +1' }, { label: '睡过去', note: '下回合弃牌 +1' }] },
  tusk: { name: '座位底下有东西', text: '你发现一根猪牙在座位底下滚来滚去。', choices: [{ label: '留着', note: '+$2' }, { label: '交给司机', note: '下回合出牌 +1' }] },
};

DT.ja.hands = { sf: 'ストレートフラッシュ', four: 'フォーカード', fh: 'フルハウス', flush: 'フラッシュ', straight: 'ストレート', three: 'スリーカード', twopair: 'ツーペア', pair: 'ワンペア', high: 'ハイカード' };
DT.zh.hands = { sf: '同花顺', four: '四条', fh: '葫芦', flush: '同花', straight: '顺子', three: '三条', twopair: '两对', pair: '一对', high: '高牌' };
DT.ja.suits = ['漁師', '狩人', '豚飼い', '農家']; DT.zh.suits = ['渔民', '猎人', '养猪人', '农夫'];
DT.ja.modes = { easy: 'やさしい', hard: 'むずかしい' }; DT.zh.modes = { easy: '简单', hard: '困难' };

/* the 44 Bubu powers (Ama = _m, Ina = _f); the jokes and shouts above are shared by each province's pair */
DT.ja.powers = {
  kumul_m: '得点したAごとに倍率+8。',
  kumul_f: '得点したJ・Q・Kごとにチップ+15、倍率+1。',
  famili_m: '同じ数字のペア以上の役は倍率×1.5。',
  famili_f: 'ほかのBubu1人につきチップ+10。Bubu Ina 1人につき倍率+2。',
  mumu_m: 'フルハウスとフォーカードは倍率×2。',
  mumu_f: 'カイカイを1つ多く持てる。ムームーのごちそうが倍率×2ではなく×3に。倍率+3。',
  singsing_m: 'ちょうど5枚出すとチップ+80。',
  singsing_f: '捨て札するたびに$1。このラウンドで使った捨て札1回につき倍率+3。',
  kaukau_m: '得点した2・3・4・5ごとに倍率+4。',
  kaukau_f: '山札の残り1枚につきチップ+1。手札に残った2・3・4・5ごとに倍率+2。',
  kopi_m: '毎ラウンド ハンド+1。毎ラウンド最初のハンドは倍率+6。',
  kopi_f: '手札上限+1。使わなかったハンドはラウンド後に1つにつき$2。',
  muruk_m: 'スリーカードは倍率×2。',
  muruk_f: '得点したHantaごとに倍率+5。',
  kundu_m: '倍率+5。カードを1枚だけ出すと倍率×1.5。',
  kundu_f: '毎ハンド、最初に得点するカードを2回数える。',
  trikangaru_m: '手札に残ったQ・Kごとに倍率×1.3。',
  trikangaru_f: '手札上限+2。ただし捨て札-1。',
  karkar_m: '毎ラウンド最初のハンドは倍率×2。',
  karkar_f: '毎ラウンド最初のハンドはチップ+60。ツーペアは倍率+8。',
  wev_m: 'このラウンドで出したハンド1つにつき倍率+3。',
  wev_f: '毎ラウンド 捨て札+1。このラウンドで使った捨て札1回につきチップ+15。',
  saksak_m: '残り捨て札1回につきチップ+25。',
  saksak_f: '使わなかった捨て札はラウンド後に1回につき$1。倍率+4。',
  tackle_m: 'ラウンド最後のハンドは倍率×2.5。',
  tackle_f: 'ハイカードとワンペアは倍率+7。',
  lakatoi_m: '手札上限+1。得点したPisごとに倍率+2。',
  lakatoi_f: 'StoaのBubuが$1安くなる。毎ラウンド後に$1。',
  toksave_m: '毎ラウンド 捨て札+1。フラッシュは倍率+6。',
  toksave_f: '利息の上限が$5から$10に上がる。',
  kanu_m: 'たどり着いた市場1つにつき倍率+2。',
  kanu_f: 'たどり着いた市場1つにつきチップ+15。4枚以上出すと倍率+3。',
  tapa_m: 'ツーペアは倍率×2。',
  tapa_f: '得点した7は2回数える。ワンペアはチップ+20。',
  kokonas_m: '得点したGadenごとに倍率+4。',
  kokonas_f: '毎ラウンド後に$2。手札に残ったGadenごとにチップ+8。',
  kina_m: '持っている$3ごとに倍率+1（最大+15）。',
  kina_f: '毎ラウンド後に$3。Kinaのしるしのカードは$1ではなく$2。',
  panpaip_m: 'ストレートは倍率×2。',
  panpaip_f: '得点したカードごとに倍率+2。',
  sakkol_m: '得点したPisごとにチップ+20。',
  sakkol_f: '3枚以下で出すと倍率×1.5。',
  riif_m: 'フラッシュは倍率×2。',
  riif_f: '捨て札置き場のカード1枚につきチップ+3。',
};
DT.zh.powers = {
  kumul_m: '每张计分的 A 倍率 +8。',
  kumul_f: '每张计分的 J、Q、K 筹码 +15、倍率 +1。',
  famili_m: '对子或更好的同点数牌型倍率 ×1.5。',
  famili_f: '你每多一位 Bubu 筹码 +10；每有一位 Bubu Ina 倍率 +2。',
  mumu_m: '葫芦和四条倍率 ×2。',
  mumu_f: '多带一份 kaikai。Mumu 大餐的倍率从 ×2 变成 ×3。倍率 +3。',
  singsing_m: '正好打出 5 张牌时筹码 +80。',
  singsing_f: '每次弃牌得 $1。本回合每用掉一次弃牌倍率 +3。',
  kaukau_m: '每张计分的 2、3、4、5 倍率 +4。',
  kaukau_f: '抽牌堆每剩一张筹码 +1。手里每留一张 2、3、4、5 倍率 +2。',
  kopi_m: '每回合出牌 +1。每回合第一手倍率 +6。',
  kopi_f: '手牌上限 +1。回合结束时每剩一次出牌得 $2。',
  muruk_m: '三条倍率 ×2。',
  muruk_f: '每张计分的 Hanta 倍率 +5。',
  kundu_m: '倍率 +5。只打出一张牌时倍率 ×1.5。',
  kundu_f: '每一手第一张计分的牌算两次。',
  trikangaru_m: '手里每留一张 Q 或 K 倍率 ×1.3。',
  trikangaru_f: '手牌上限 +2，但弃牌 -1。',
  karkar_m: '每回合第一手倍率 ×2。',
  karkar_f: '每回合第一手筹码 +60。两对倍率 +8。',
  wev_m: '本回合每已出一手倍率 +3。',
  wev_f: '每回合弃牌 +1。本回合每用掉一次弃牌筹码 +15。',
  saksak_m: '每剩一次弃牌筹码 +25。',
  saksak_f: '回合结束时每剩一次弃牌得 $1。倍率 +4。',
  tackle_m: '每回合最后一手倍率 ×2.5。',
  tackle_f: '高牌和一对倍率 +7。',
  lakatoi_m: '手牌上限 +1。每张计分的 Pis 倍率 +2。',
  lakatoi_f: 'Stoa 里的 Bubu 便宜 $1。每回合结束得 $1。',
  toksave_m: '每回合弃牌 +1。同花倍率 +6。',
  toksave_f: '利息上限从 $5 提高到 $10。',
  kanu_m: '每到过一个市场倍率 +2。',
  kanu_f: '每到过一个市场筹码 +15。打出 4 张或更多时倍率 +3。',
  tapa_m: '两对倍率 ×2。',
  tapa_f: '每张计分的 7 算两次。一对筹码 +20。',
  kokonas_m: '每张计分的 Gaden 倍率 +4。',
  kokonas_f: '每回合结束得 $2。手里每留一张 Gaden 筹码 +8。',
  kina_m: '你每有 $3 倍率 +1（最多 +15）。',
  kina_f: '每回合结束得 $3。带 Kina 印记的牌给 $2，而不是 $1。',
  panpaip_m: '顺子倍率 ×2。',
  panpaip_f: '每张计分的牌倍率 +2。',
  sakkol_m: '每张计分的 Pis 筹码 +20。',
  sakkol_f: '打出 3 张或更少时倍率 ×1.5。',
  riif_m: '同花倍率 ×2。',
  riif_f: '弃牌堆每有一张牌筹码 +3。',
};
DT.ja.marks = { bilas: { en: '顔のペイント', text: 'このカードが得点するとチップ+30。' }, paia: { en: '火', text: 'このカードが得点すると倍率+4。' }, kina: { en: '貝のお金', text: 'このカードが得点すると$1。' }, olkala: { en: 'すべての色', text: 'すべてのマークとして数えるので、どのフラッシュにも入る。' }, laki: { en: '幸運', text: 'このカードが得点すると、1/4の確率で倍率+20、1/12の確率で$10。' } };
DT.zh.marks = { bilas: { en: '脸部彩绘', text: '这张牌计分时筹码 +30。' }, paia: { en: '火', text: '这张牌计分时倍率 +4。' }, kina: { en: '贝壳钱', text: '这张牌计分时得 $1。' }, olkala: { en: '所有颜色', text: '算作所有花色，能放进任何同花。' }, laki: { en: '幸运', text: '这张牌计分时，1/4 机会倍率 +20，1/12 机会得 $10。' } };

/* English snapshot, taken once, so switching back restores the originals */
let EN_SNAP = null;
function snapEN() {
  if (EN_SNAP) return;
  const pick = (o, ks) => Object.fromEntries(ks.filter(k => o[k] != null).map(k => [k, Array.isArray(o[k]) ? o[k].slice() : o[k]]));
  EN_SNAP = {
    wantok: Object.fromEntries(Object.entries(WANTOK).map(([k, w]) => [k, pick(w, ['text', 'quip', 'shouts'])])),
    regions: Object.fromEntries(Object.entries(REGIONS).map(([k, r]) => [k, pick(r, ['en', 'text'])])),
    kaikai: Object.fromEntries(Object.entries(KAIKAI).map(([k, f]) => [k, pick(f, ['en', 'text'])])),
    marks: Object.fromEntries(Object.entries(MARKS).map(([k, f]) => [k, pick(f, ['en', 'text'])])),
    markets: MARKETS.map(m => pick(m, ['name', 'line'])),
    levels: LEVELS.map(l => l.en),
    bosses: Object.fromEntries(MARKETS.map(m => [m.boss.id, pick(m.boss, ['role', 'text', 'says', 'taunts', 'why'])])),
    pmv: Object.fromEntries(PMV_EVENTS.map(e => [e.id, { name: e.name, text: e.text, choices: e.choices.map(c => pick(c, ['label', 'note'])) }])),
    hands: Object.fromEntries(Object.entries(HANDS).map(([k, h]) => [k, h.name])),
    suits: SUITS.map(s => s.en),
    modes: Object.fromEntries(Object.entries(RIVAL_MODES).filter(([, m]) => m).map(([k, m]) => [k, m.label])),
  };
}
function applyLang(lang) {
  snapEN();
  const D = lang === 'en' ? null : DT[lang], E = EN_SNAP;
  for (const k of Object.keys(WANTOK)) {   // jokes and shouts by province, powers by Bubu
    const w = WANTOK[k], p = D && D.wantok[w.base || k];
    Object.assign(w, E.wantok[k], p && { quip: p.quip, shouts: p.shouts }, D && (D.powers[k] ? { text: D.powers[k] } : p && !w.base ? { text: p.text } : null));
  }
  for (const k of Object.keys(MARKS)) Object.assign(MARKS[k], E.marks[k], D && D.marks[k]);
  for (const k of Object.keys(REGIONS)) Object.assign(REGIONS[k], E.regions[k], D && D.regions[k]);
  for (const k of Object.keys(KAIKAI)) Object.assign(KAIKAI[k], E.kaikai[k], D && D.kaikai[k]);
  MARKETS.forEach((m, i) => { m.name = D ? D.marketWord.replace('{short}', m.short) : E.markets[i].name; m.line = D ? D.markets[i] : E.markets[i].line; });
  LEVELS.forEach((l, i) => { l.en = D ? D.levels[i] : E.levels[i]; });
  MARKETS.forEach(m => { const b = m.boss; Object.assign(b, E.bosses[b.id], D && D.bosses[b.id]); });
  for (const ev of PMV_EVENTS) { const src = (D && D.pmv[ev.id]) || E.pmv[ev.id]; ev.name = src.name; ev.text = src.text; ev.choices.forEach((c, i) => { const s = src.choices[i] || {}; c.label = s.label; if (s.note != null || c.note != null) c.note = s.note; }); }
  for (const k of Object.keys(HANDS)) HANDS[k].name = D ? D.hands[k] : E.hands[k];
  SUITS.forEach((s, i) => { s.en = D ? D.suits[i] : E.suits[i]; });
  for (const [k, m] of Object.entries(RIVAL_MODES)) if (m) m.label = D ? D.modes[k] : E.modes[k];
  LANG = lang;
  if (typeof document !== 'undefined') document.documentElement.lang = LANG_TAG[lang];
}
