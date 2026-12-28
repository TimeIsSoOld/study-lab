/**
 * 虞云书 · 5大主题互动收藏卡包数据与本地收集引擎（25张 3D 动画高清立绘卡，零外网依赖）
 * 主题：1.拉布拉多警察  2.爱心萌可  3.汪汪队  4.迪士尼角色  5.三丽鸥角色
 */
(function () {
  const STORAGE_KEY = 'lab_card_collection_v1';

  const PACKS = [
    {
      id: 'labrador',
      name: '安全警长啦咘啦哆',
      subtitle: '宝宝巴士安全守护队',
      accent: '#2563EB',
      soft: 'rgba(219, 234, 254, 0.88)',
      glow: 'rgba(37, 99, 235, 0.48)',
      foilGrad: 'linear-gradient(145deg, #3B82F6 0%, #1D4ED8 52%, #1E3A8A 100%)',
      cards: [
        { id: 'lab_01', num: '01', name: '啦咘啦哆警长', title: '森林小镇警长', rarity: 'SSR', img: 'assets/cards/lab_01.jpg', line: '放心吧，没有我啦咘啦哆警长解决不了的案件！你真棒！' },
        { id: 'lab_02', num: '02', name: '杜兵警员', title: '热血功夫搭档', rarity: 'SR', img: 'assets/cards/lab_02.jpg', line: '没有人能从我的手里逃跑！杜兵警员为你点赞！' },
        { id: 'lab_03', num: '03', name: '小蝶警员', title: '高科技蝴蝶犬', rarity: 'SR', img: 'assets/cards/lab_03.jpg', line: '小蝶警员出动无人机！这道题你解得又聪明又漂亮！' },
        { id: 'lab_04', num: '04', name: '羚羚羊', title: '警局热心伙伴', rarity: 'R', img: 'assets/cards/lab_04.jpg', line: '羚羚羊为你鼓掌！安全小卫士，越学越厉害！' },
        { id: 'lab_05', num: '05', name: '小啦咘啦哆', title: '童年见习小警长', rarity: 'R', img: 'assets/cards/lab_05.jpg', line: '从小就爱动脑筋！小啦咘啦哆开着迷你警车来祝贺你！' },
      ],
    },
    {
      id: 'teenieping',
      name: '爱心萌可',
      subtitle: '奇妙萌可甜心魔法',
      accent: '#EC4899',
      soft: 'rgba(252, 231, 243, 0.9)',
      glow: 'rgba(236, 72, 153, 0.48)',
      foilGrad: 'linear-gradient(145deg, #F472B6 0%, #EC4899 52%, #BE185D 100%)',
      cards: [
        { id: 'tnp_01', num: '01', name: '爱心萌可', title: '甜心元气主将', rarity: 'SSR', img: 'assets/cards/tnp_01.jpg', line: '爱心萌可施展甜心魔法！你答得太棒啦，恰恰！' },
        { id: 'tnp_02', num: '02', name: '乐美公主', title: '星光魔法少女', rarity: 'SR', img: 'assets/cards/tnp_02.jpg', line: '乐美公主为你鼓掌！勇敢思考的样子闪闪发光！' },
        { id: 'tnp_03', num: '03', name: '芭蕾萌可', title: '优雅转圈精灵', rarity: 'SR', img: 'assets/cards/tnp_03.jpg', line: '芭蕾萌可为你跳一支旋转舞，你的思路真优雅！' },
        { id: 'tnp_04', num: '04', name: '糖果萌可', title: '彩虹甜蜜小星', rarity: 'R', img: 'assets/cards/tnp_04.jpg', line: '送你一颗甜甜的彩虹糖果，答对题目心情美美哒！' },
        { id: 'tnp_05', num: '05', name: '星星萌可', title: '闪亮梦境守护', rarity: 'R', img: 'assets/cards/tnp_05.jpg', line: '一闪一闪亮晶晶，星星萌可把最亮的星章送给你！' },
      ],
    },
    {
      id: 'pawpatrol',
      name: '汪汪队',
      subtitle: '没有困难的工作',
      accent: '#EA580C',
      soft: 'rgba(255, 237, 213, 0.9)',
      glow: 'rgba(234, 88, 12, 0.48)',
      foilGrad: 'linear-gradient(145deg, #FB923C 0%, #EA580C 52%, #9A3412 100%)',
      cards: [
        { id: 'paw_01', num: '01', name: '阿奇', title: '超级特工警犬', rarity: 'SSR', img: 'assets/cards/paw_01.jpg', line: '包在阿奇身上！没有困难的题目，只有勇敢的云书！' },
        { id: 'paw_02', num: '02', name: '毛毛', title: '消防急救达人', rarity: 'SR', img: 'assets/cards/paw_02.jpg', line: '我火力全开啦！毛毛为你送上最热情的消防掌声！' },
        { id: 'paw_03', num: '03', name: '天天', title: '粉色云端飞行员', rarity: 'SR', img: 'assets/cards/paw_03.jpg', line: '让我们飞上天空吧！天天觉得你答得又轻巧又漂亮！' },
        { id: 'paw_04', num: '04', name: '小砾', title: '工程大力士', rarity: 'R', img: 'assets/cards/paw_04.jpg', line: '小砾已经准备好了！难题通通推平，你真棒！' },
        { id: 'paw_05', num: '05', name: '灰灰', title: '环保智多星', rarity: 'R', img: 'assets/cards/paw_05.jpg', line: '绿色代表出发！灰灰最喜欢你爱动脑筋的样子！' },
      ],
    },
    {
      id: 'disney',
      name: '迪士尼角色',
      subtitle: '奇妙梦想童话城堡',
      accent: '#6366F1',
      soft: 'rgba(224, 231, 255, 0.9)',
      glow: 'rgba(99, 102, 241, 0.48)',
      foilGrad: 'linear-gradient(145deg, #818CF8 0%, #6366F1 52%, #4338CA 100%)',
      cards: [
        { id: 'dis_01', num: '01', name: '艾莎女王', title: '冰雪星辰魔法', rarity: 'SSR', img: 'assets/cards/dis_01.jpg', line: '冰雪魔法为你绽放！艾莎女王夸你冷静又聪明！' },
        { id: 'dis_02', num: '02', name: '玲娜贝儿', title: '粉色探秘小狐狸', rarity: 'SR', img: 'assets/cards/dis_02.jpg', line: '玲娜贝儿举起放大镜发现啦：你真是个解谜小天才！' },
        { id: 'dis_03', num: '03', name: '星黛露', title: '紫梦芭蕾小兔', rarity: 'SR', img: 'assets/cards/dis_03.jpg', line: '星黛露送你紫罗兰星光，坚持梦想就会发光哦！' },
        { id: 'dis_04', num: '04', name: '米奇', title: '快乐经典伙伴', rarity: 'R', img: 'assets/cards/dis_04.jpg', line: '米奇大声为你欢呼！学习像去游乐园一样开心！' },
        { id: 'dis_05', num: '05', name: '草莓熊', title: '香甜粉红抱抱', rarity: 'R', img: 'assets/cards/dis_05.jpg', line: '草莓熊给你一个香喷喷的大抱抱，答得真好！' },
      ],
    },
    {
      id: 'sanrio',
      name: '三丽鸥角色',
      subtitle: '软萌云朵治愈家族',
      accent: '#0EA5E9',
      soft: 'rgba(224, 242, 254, 0.9)',
      glow: 'rgba(14, 165, 233, 0.48)',
      foilGrad: 'linear-gradient(145deg, #38BDF8 0%, #0EA5E9 52%, #0369A1 100%)',
      cards: [
        { id: 'san_01', num: '01', name: '玉桂狗', title: '云端飞翔大耳汪', rarity: 'SSR', img: 'assets/cards/san_01.jpg', line: '玉桂狗扇着大耳朵飞来祝贺你！你今天表现满分的棒！' },
        { id: 'san_02', num: '02', name: '库洛米', title: '酷甜小恶魔帽', rarity: 'SR', img: 'assets/cards/san_02.jpg', line: '哼哼，库洛米宣布这道题你答得超酷，给你一张闪卡！' },
        { id: 'san_03', num: '03', name: '美乐蒂', title: '粉帽温柔小兔', rarity: 'SR', img: 'assets/cards/san_03.jpg', line: '美乐蒂为你折了一朵粉色小花，慢慢想就能答对哦！' },
        { id: 'san_04', num: '04', name: '凯蒂猫', title: '红蝴蝶结萌友', rarity: 'R', img: 'assets/cards/san_04.jpg', line: '凯蒂猫摇摇蝴蝶结，祝贺你又收获一颗智慧星星！' },
        { id: 'san_05', num: '05', name: '布丁狗', title: '焦糖贝雷帽萌犬', rarity: 'R', img: 'assets/cards/san_05.jpg', line: '布丁狗摇着小尾巴为你开心，软萌又聪明的你最棒！' },
      ],
    },
  ];

  const ALL_CARDS = [];
  const CARD_MAP = {};
  const PACK_MAP = {};

  for (const pack of PACKS) {
    PACK_MAP[pack.id] = pack;
    for (const c of pack.cards) {
      const enriched = Object.assign({}, c, { packId: pack.id, packName: pack.name });
      ALL_CARDS.push(enriched);
      CARD_MAP[c.id] = enriched;
    }
  }

  function resolveImg(rel) {
    const inSubdir = /\/games\//.test(location.pathname);
    return (inSubdir ? '../' : '') + rel;
  }

  function loadCollection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveCollection(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function getCount(cardId) {
    const col = loadCollection();
    return Number(col[cardId] || 0);
  }

  function getStats() {
    const col = loadCollection();
    let uniqueCount = 0;
    let totalDraws = 0;
    const byPack = {};
    for (const pack of PACKS) {
      let packUnique = 0;
      for (const c of pack.cards) {
        const n = Number(col[c.id] || 0);
        if (n > 0) {
          uniqueCount += 1;
          packUnique += 1;
          totalDraws += n;
        }
      }
      byPack[pack.id] = { unique: packUnique, total: pack.cards.length };
    }
    return { uniqueCount, totalCards: ALL_CARDS.length, totalDraws, byPack, collection: col };
  }

  // 随机抽取 1 张卡（允许重复，R 52% / SR 33% / SSR 15%）
  function drawOne(optionalPackId) {
    const pool = optionalPackId && PACK_MAP[optionalPackId]
      ? PACK_MAP[optionalPackId].cards.map((c) => CARD_MAP[c.id])
      : ALL_CARDS;
    const weights = pool.map((c) => (c.rarity === 'SSR' ? 15 : c.rarity === 'SR' ? 33 : 52));
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    let picked = pool[0];
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        picked = pool[i];
        break;
      }
    }
    const col = loadCollection();
    const prev = Number(col[picked.id] || 0);
    const next = prev + 1;
    col[picked.id] = next;
    saveCollection(col);
    return {
      card: picked,
      pack: PACK_MAP[picked.packId],
      count: next,
      isNew: prev === 0,
    };
  }

  window.LabCards = {
    PACKS,
    ALL_CARDS,
    CARD_MAP,
    PACK_MAP,
    resolveImg,
    loadCollection,
    getCount,
    getStats,
    drawOne,
  };
})();
