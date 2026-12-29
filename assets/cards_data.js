/**
 * 虞云书 · 互动收藏卡包数据与本地收集引擎（当前 72 张 3D 动画高清立绘卡，零外网依赖）
 * 主题：1.安全警长啦咘啦哆(5)  2.爱心萌可(35)  3.汪汪队(15)  4.迪士尼角色(7)  5.三丽鸥角色(10)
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
        { id: 'tnp_06', num: '06', name: '幸运萌可', title: '四叶草幸运星', rarity: 'SSR', img: 'assets/cards/tnp_06.jpg', line: '四叶草魔法降临！幸运萌可说爱思考的孩子运气最好！' },
        { id: 'tnp_07', num: '07', name: '微笑萌可', title: '暖阳花田精灵', rarity: 'SR', img: 'assets/cards/tnp_07.jpg', line: '微笑萌可给你浇灌快乐小花，笑眯眯答对真棒！' },
        { id: 'tnp_08', num: '08', name: '希望萌可', title: '紫晶歌姬萌可', rarity: 'SR', img: 'assets/cards/tnp_08.jpg', line: '拉拉拉！希望萌可拿起麦克风，为你唱一首胜利之歌！' },
        { id: 'tnp_09', num: '09', name: '勇敢萌可', title: '星耀活力骑士', rarity: 'SR', img: 'assets/cards/tnp_09.jpg', line: '冲呀！勇敢萌可最佩服你遇到难题不退缩的样子！' },
        { id: 'tnp_10', num: '10', name: '画画萌可', title: '彩虹画笔精灵', rarity: 'R', img: 'assets/cards/tnp_10.jpg', line: '画画萌可用爱心画笔为你画出一颗闪亮大红花！' },
        { id: 'tnp_11', num: '11', name: '甜心蛋糕萌可', title: '草莓烘焙魔法师', rarity: 'SSR', img: 'assets/cards/tnp_11.jpg', line: '香喷喷的魔法纸杯蛋糕出炉啦！奖励聪明的小云书！' },
        { id: 'tnp_12', num: '12', name: '宝石萌可', title: '蓝钻星辉公主', rarity: 'SSR', img: 'assets/cards/tnp_12.jpg', line: '像蓝宝石一样闪耀！宝石萌可为你点亮智慧皇冠！' },
        { id: 'tnp_13', num: '13', name: '彩虹萌可', title: '七彩丝带仙子', rarity: 'SR', img: 'assets/cards/tnp_13.jpg', line: '挥动彩虹丝带！答对这一题，天空挂起七色彩虹！' },
        { id: 'tnp_14', num: '14', name: '音乐萌可', title: '珍珠小提琴手', rarity: 'SR', img: 'assets/cards/tnp_14.jpg', line: '叮咚叮咚，音乐萌可拉响金色音符为你喝彩！' },
        { id: 'tnp_15', num: '15', name: '冰雪萌可', title: '晶莹雪花仙灵', rarity: 'SR', img: 'assets/cards/tnp_15.jpg', line: '冰雪萌可洒下晶莹雪花，夸你冷静又细心！' },
        { id: 'tnp_16', num: '16', name: '花花萌可', title: '樱花花伞精灵', rarity: 'R', img: 'assets/cards/tnp_16.jpg', line: '转起粉粉的樱花小伞，花花萌可送你满怀芬芳！' },
        { id: 'tnp_17', num: '17', name: '蝴蝶萌可', title: '幻彩蝶翼仙子', rarity: 'SR', img: 'assets/cards/tnp_17.jpg', line: '水晶蝴蝶翩翩起舞！蝴蝶萌可说你的进步飞快呀！' },
        { id: 'tnp_18', num: '18', name: '泡泡萌可', title: '七彩珍珠泡泡', rarity: 'R', img: 'assets/cards/tnp_18.jpg', line: '啵啵啵！泡泡萌可吹出满天彩虹泡泡祝贺你！' },
        { id: 'tnp_19', num: '19', name: '冰淇淋萌可', title: '薄荷草莓甜筒', rarity: 'R', img: 'assets/cards/tnp_19.jpg', line: '三层魔法冰淇淋送给你！答对题目清凉又甜蜜！' },
        { id: 'tnp_20', num: '20', name: '故事书萌可', title: '金边智慧学者', rarity: 'R', img: 'assets/cards/tnp_20.jpg', line: '翻开闪光的童话书，故事书萌可把你的聪明记下来啦！' },
        { id: 'tnp_21', num: '21', name: '太阳萌可', title: '暖金阳光灯笼', rarity: 'SR', img: 'assets/cards/tnp_21.jpg', line: '太阳萌可点亮温暖小灯笼，照亮你的每一个好点子！' },
        { id: 'tnp_22', num: '22', name: '月亮萌可', title: '星夜弯月守护', rarity: 'SR', img: 'assets/cards/tnp_22.jpg', line: '抱着发光的小弯月，月亮萌可夸你专注又温柔！' },
        { id: 'tnp_23', num: '23', name: '草莓萌可', title: '红果波点甜心', rarity: 'R', img: 'assets/cards/tnp_23.jpg', line: '摘一颗熟透的魔法草莓，草莓萌可为你欢呼！' },
        { id: 'tnp_24', num: '24', name: '蜜桃萌可', title: '粉云甜桃仙子', rarity: 'R', img: 'assets/cards/tnp_24.jpg', line: '坐着软绵绵的粉云飘来，蜜桃萌可送你甜甜好运！' },
        { id: 'tnp_25', num: '25', name: '海洋萌可', title: '珍珠贝壳人鱼', rarity: 'SR', img: 'assets/cards/tnp_25.jpg', line: '海洋萌可捧起闪亮珍珠，夸你像大海一样充满智慧！' },
        { id: 'tnp_26', num: '26', name: '天使羽毛萌可', title: '圣洁金羽光环', rarity: 'SSR', img: 'assets/cards/tnp_26.jpg', line: '天使羽毛萌可挥动金色羽笔，写下你闪闪发光的一百分！' },
        { id: 'tnp_27', num: '27', name: '樱桃萌可', title: '双生红樱丝带', rarity: 'R', img: 'assets/cards/tnp_27.jpg', line: '摇摇双马尾小樱桃，樱桃萌可说你今天元气满满！' },
        { id: 'tnp_28', num: '28', name: '钢琴萌可', title: '黑白琴键乐灵', rarity: 'R', img: 'assets/cards/tnp_28.jpg', line: '踩着发光的象牙琴键，钢琴萌可为你弹奏掌声曲！' },
        { id: 'tnp_29', num: '29', name: '魔术萌可', title: '紫帽星光魔术师', rarity: 'SR', img: 'assets/cards/tnp_29.jpg', line: '变变变！魔术萌可从高礼帽里变出一份超级大表扬！' },
        { id: 'tnp_30', num: '30', name: '云朵萌可', title: '棉花糖彩虹云', rarity: 'R', img: 'assets/cards/tnp_30.jpg', line: '飘在软软的棉花糖云上，云朵萌可说解题也可以很轻松！' },
        { id: 'tnp_31', num: '31', name: '甜梦萌可', title: '捕梦网星夜灵', rarity: 'R', img: 'assets/cards/tnp_31.jpg', line: '甜梦萌可挥舞捕梦魔杖，把好心情和好成绩都留给你！' },
        { id: 'tnp_32', num: '32', name: '皇冠萌可', title: '玫瑰金荣耀女皇', rarity: 'SSR', img: 'assets/cards/tnp_32.jpg', line: '戴上璀璨大皇冠！皇冠萌可封你为今天的解题小冠军！' },
        { id: 'tnp_33', num: '33', name: '小熊萌可', title: '焦糖泰迪暖心宝', rarity: 'R', img: 'assets/cards/tnp_33.jpg', line: '抱着软软的泰迪小熊，小熊萌可给你一个暖暖大抱抱！' },
        { id: 'tnp_34', num: '34', name: '猫咪萌可', title: '粉耳铃铛喵仙子', rarity: 'R', img: 'assets/cards/tnp_34.jpg', line: '喵呜！猫咪萌可摇响金铃铛，夸你机灵又可爱！' },
        { id: 'tnp_35', num: '35', name: '独角兽萌可', title: '幻彩极光独角兽', rarity: 'SSR', img: 'assets/cards/tnp_35.jpg', line: '传说级幻彩极光绽放！独角兽萌可把最稀有的星愿送给你！' },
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
        { id: 'paw_06', num: '06', name: '路马', title: '水上冲浪专家', rarity: 'SR', img: 'assets/cards/paw_06.jpg', line: '让我们潜入水中吧！路马踏着浪花来为你欢呼！' },
        { id: 'paw_07', num: '07', name: '珠珠', title: '雪山救援英雄', rarity: 'SSR', img: 'assets/cards/paw_07.jpg', line: '冰雪或雪地，我随时准备就绪！珠珠为你点大大的赞！' },
        { id: 'paw_08', num: '08', name: '小克', title: '丛林顺风耳', rarity: 'SR', img: 'assets/cards/paw_08.jpg', line: '我的大耳朵听见啦，你这道题答得又准又响亮！' },
        { id: 'paw_09', num: '09', name: '莱德队长', title: '汪汪队总指挥', rarity: 'SSR', img: 'assets/cards/paw_09.jpg', line: '没有困难的工作，只有勇敢的狗狗和聪明的你！任务完成！' },
        { id: 'paw_10', num: '10', name: '贝贝', title: '大城市疾风向导', rarity: 'SR', img: 'assets/cards/paw_10.jpg', line: '贝贝开着酷炫小摩托赶来啦，这座城市的聪明冠军就是你！' },
        { id: 'paw_11', num: '11', name: '雷克斯', title: '恐龙王国专家', rarity: 'SR', img: 'assets/cards/paw_11.jpg', line: '吼呜！雷克斯带着恐龙伙伴一起为你的正确答案鼓掌！' },
        { id: 'paw_12', num: '12', name: '机械狗', title: '超级AI导航员', rarity: 'R', img: 'assets/cards/paw_12.jpg', line: '滴答滴答！机械狗扫描完毕：你的答题准确率满分！' },
        { id: 'paw_13', num: '13', name: '小塔', title: '威力双子男神', rarity: 'R', img: 'assets/cards/paw_13.jpg', line: '迷你超能力启动！小塔说小小细节都难不倒细心的你！' },
        { id: 'paw_14', num: '14', name: '艾拉', title: '威力双子女英雄', rarity: 'R', img: 'assets/cards/paw_14.jpg', line: '变大超能力绽放！艾拉为你送上大大的星光奖励！' },
        { id: 'paw_15', num: '15', name: '珊瑚', title: '人鱼海湾守护者', rarity: 'SR', img: 'assets/cards/paw_15.jpg', line: '摆动闪亮人鱼尾！珊瑚从海湾送来一颗幸运珍珠！' },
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
        { id: 'dis_06', num: '06', name: '朱迪警官', title: '疯狂动物城兔警官', rarity: 'SSR', img: 'assets/cards/dis_06.jpg', line: '在这里任何人都能成就任何梦想！朱迪警官向勇敢的你敬礼！' },
        { id: 'dis_07', num: '07', name: '尼克狐狸', title: '动物城机智拍档', rarity: 'SR', img: 'assets/cards/dis_07.jpg', line: '嘿，小天才！尼克冲你眨眨眼：这题解得比我还机智！' },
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
        { id: 'san_06', num: '06', name: '帕恰狗', title: '元气足球小萌犬', rarity: 'SSR', img: 'assets/cards/san_06.jpg', line: '帕恰狗颠起小足球为你欢呼！你今天解题又快又稳！' },
        { id: 'san_07', num: '07', name: '双子星', title: '弯月云端星兄妹', rarity: 'SSR', img: 'assets/cards/san_07.jpg', line: '双子星挥动星光魔杖，把夜空最亮的智慧星送给你！' },
        { id: 'san_08', num: '08', name: '大眼蛙', title: '荷叶欢唱小青蛙', rarity: 'SR', img: 'assets/cards/san_08.jpg', line: '呱呱！大眼蛙在荷叶上跳起胜利舞，夸你真机灵！' },
        { id: 'san_09', num: '09', name: '酷企鹅', title: '星糖耍酷小企鹅', rarity: 'SR', img: 'assets/cards/san_09.jpg', line: '酷企鹅抱起胳膊点点头：不错嘛，这题答得相当帅气！' },
        { id: 'san_10', num: '10', name: '汉顿', title: '珊瑚泡泡好伙伴', rarity: 'SR', img: 'assets/cards/san_10.jpg', line: '汉顿和头顶小章鱼一起冒泡祝贺你，越学越厉害啦！' },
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

  // 7 大主题专属特效卡背体系（零外网依赖、轻量化矢量金属浮雕，兼顾 2017 iPad Pro 满帧流畅）
  const PACK_BACK_THEMES = {
    labrador: {
      code: 'SAFETY GUARD · S01',
      badge: '森林警徽守护',
      bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #0F2354 58%, #08122E 100%)',
      accent: '#60A5FA',
      accentSoft: 'rgba(96, 165, 250, 0.28)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="72" stroke="rgba(147,197,253,0.22)" stroke-width="1.2" stroke-dasharray="4 5"/>
        <circle cx="90" cy="90" r="54" stroke="rgba(250,204,21,0.34)" stroke-width="1.4"/>
        <path d="M90 28 L134 46 V88 C134 118 114 140 90 152 C66 140 46 118 46 88 V46 Z" fill="rgba(37,99,235,0.34)" stroke="#FACC15" stroke-width="2.2"/>
        <path d="M90 54 L99 76 L123 78 L104 93 L110 116 L90 103 L70 116 L76 93 L57 78 L81 76 Z" fill="#FDE047" fill-opacity="0.92"/>
        <line x1="20" y1="90" x2="40" y2="90" stroke="rgba(147,197,253,0.45)" stroke-width="1.5"/>
        <line x1="140" y1="90" x2="160" y2="90" stroke="rgba(147,197,253,0.45)" stroke-width="1.5"/>
      </svg>`,
    },
    teenieping: {
      code: 'HEART MAGIC · S02',
      badge: '甜心魔法星阵',
      bg: 'radial-gradient(circle at 50% 42%, #6B1D57 0%, #3B1036 58%, #1C081E 100%)',
      accent: '#F472B6',
      accentSoft: 'rgba(244, 114, 182, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="70" stroke="rgba(249,168,212,0.26)" stroke-width="1.2" stroke-dasharray="3 5"/>
        <path d="M90 18 L104 76 L162 90 L104 104 L90 162 L76 104 L18 90 L76 76 Z" stroke="rgba(253,224,71,0.45)" stroke-width="1.3" fill="rgba(244,114,182,0.12)"/>
        <path d="M52 84 C36 66 26 78 34 94 C40 104 52 104 60 98" stroke="#FBCFE8" stroke-width="2" stroke-linecap="round"/>
        <path d="M128 84 C144 66 154 78 146 94 C140 104 128 104 120 98" stroke="#FBCFE8" stroke-width="2" stroke-linecap="round"/>
        <path d="M90 124 C90 124 54 101 54 77 C54 63 65 54 77 54 C84 54 88 58 90 63 C92 58 96 54 103 54 C115 54 126 63 126 77 C126 101 90 124 90 124 Z" fill="rgba(244,114,182,0.72)" stroke="#FEF08A" stroke-width="2.2"/>
        <circle cx="90" cy="84" r="9" fill="#FFF1F2" fill-opacity="0.88"/>
      </svg>`,
    },
    pawpatrol: {
      code: 'RESCUE TEAM · S03',
      badge: '汪汪救援盾徽',
      bg: 'radial-gradient(circle at 50% 42%, #8C2D0B 0%, #4A1809 58%, #220B05 100%)',
      accent: '#FB923C',
      accentSoft: 'rgba(251, 146, 60, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <path d="M90 22 L144 44 L136 112 C132 134 112 150 90 158 C68 150 48 134 44 112 L36 44 Z" fill="rgba(234,88,12,0.34)" stroke="#FDBA74" stroke-width="2.4"/>
        <path d="M90 34 L132 51 L126 108 C123 125 107 139 90 146 C73 139 57 125 54 108 L48 51 Z" stroke="rgba(254,240,138,0.45)" stroke-width="1.2"/>
        <ellipse cx="90" cy="106" rx="22" ry="18" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="65" cy="79" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="82" cy="68" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="98" cy="68" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="115" cy="79" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
      </svg>`,
    },
    disney: {
      code: 'DREAM CASTLE · S04',
      badge: '星梦童话城堡',
      bg: 'radial-gradient(circle at 50% 40%, #2E3484 0%, #191C4D 58%, #0B0D28 100%)',
      accent: '#818CF8',
      accentSoft: 'rgba(129, 140, 248, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <path d="M24 108 C42 48 124 34 156 64" stroke="#FDE68A" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
        <path d="M154 60 L158 68 L166 70 L158 73 L154 81 L151 73 L143 70 L151 68 Z" fill="#FEF08A"/>
        <path d="M52 138 V96 H64 V74 L70 58 L76 74 V96 H82 V64 L90 42 L98 64 V96 H104 V74 L110 58 L116 74 V96 H128 V138 Z" fill="rgba(165,180,252,0.34)" stroke="#E0E7FF" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M80 138 V116 C80 110 84 106 90 106 C96 106 100 110 100 116 V138 Z" fill="#1E1B4B" stroke="#FDE68A" stroke-width="1.4"/>
        <circle cx="44" cy="60" r="3" fill="#FEF08A"/>
        <circle cx="136" cy="48" r="2.5" fill="#C7D2FE"/>
      </svg>`,
    },
    sanrio: {
      code: 'CLOUD FAMILY · S05',
      badge: '云朵蝴蝶结家族',
      bg: 'radial-gradient(circle at 50% 42%, #0C5A8A 0%, #0D3558 58%, #071D33 100%)',
      accent: '#38BDF8',
      accentSoft: 'rgba(56, 189, 248, 0.32)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="68" stroke="rgba(186,230,253,0.26)" stroke-width="1.2" stroke-dasharray="3 5"/>
        <path d="M52 122 H128 C140 122 148 114 148 103 C148 93 140 85 130 85 C127 72 115 62 100 62 C87 62 76 70 72 81 C69 80 66 79 62 79 C49 79 38 89 38 102 C38 113 44 122 52 122 Z" fill="rgba(186,230,253,0.26)" stroke="#BAE6FD" stroke-width="2"/>
        <ellipse cx="72" cy="90" rx="16" ry="11" transform="rotate(-14 72 90)" fill="#F472B6" fill-opacity="0.82" stroke="#FCE7F3" stroke-width="1.6"/>
        <ellipse cx="108" cy="90" rx="16" ry="11" transform="rotate(14 108 90)" fill="#F472B6" fill-opacity="0.82" stroke="#FCE7F3" stroke-width="1.6"/>
        <circle cx="90" cy="90" r="8.5" fill="#FDE047" stroke="#FFF" stroke-width="1.6"/>
      </svg>`,
    },
    mylittlepony: {
      code: 'HARMONY MAGIC · S06',
      badge: '友谊彩虹魔法阵',
      bg: 'radial-gradient(circle at 50% 42%, #5B218A 0%, #311254 58%, #160729 100%)',
      accent: '#C084FC',
      accentSoft: 'rgba(192, 132, 252, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <path d="M32 122 A58 58 0 0 1 148 122" stroke="#F472B6" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <path d="M42 122 A48 48 0 0 1 138 122" stroke="#FACC15" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <path d="M52 122 A38 38 0 0 1 128 122" stroke="#38BDF8" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <path d="M90 42 L99 78 L135 87 L99 96 L90 132 L81 96 L45 87 L81 78 Z" fill="#FDE047" fill-opacity="0.92" stroke="#FFF" stroke-width="1.5"/>
        <circle cx="54" cy="54" r="4" fill="#F472B6"/>
        <circle cx="126" cy="54" r="4" fill="#38BDF8"/>
      </svg>`,
    },
    peppapig: {
      code: 'SUNNY PUDDLE · S07',
      badge: '晴日泥坑彩虹',
      bg: 'radial-gradient(circle at 50% 42%, #8F1D48 0%, #52102B 58%, #260715 100%)',
      accent: '#FB7185',
      accentSoft: 'rgba(251, 113, 133, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="128" cy="54" r="15" fill="#FDE047" fill-opacity="0.9"/>
        <path d="M36 108 A54 54 0 0 1 144 108" stroke="#FB7185" stroke-width="6" stroke-linecap="round"/>
        <path d="M46 108 A44 44 0 0 1 134 108" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/>
        <path d="M56 108 A34 34 0 0 1 124 108" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="90" cy="132" rx="46" ry="13" fill="rgba(253,224,71,0.28)" stroke="#FDE68A" stroke-width="1.8"/>
        <circle cx="64" cy="126" r="3.5" fill="#FDE68A"/>
        <circle cx="116" cy="124" r="4" fill="#FBCFE8"/>
      </svg>`,
    },
  };

  function getPackBackTheme(packId) {
    return PACK_BACK_THEMES[packId] || PACK_BACK_THEMES.disney;
  }

  // 随机抽取 1 张卡（允许重复，R 52% / SR 33% / SSR 15%；options.save === false 时为试拆体验不入册）
  function drawOne(optionalPackId, options) {
    const shouldSave = !(options && options.save === false);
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
    let next = prev;
    if (shouldSave) {
      next = prev + 1;
      col[picked.id] = next;
      saveCollection(col);
    }
    return {
      card: picked,
      pack: PACK_MAP[picked.packId],
      count: next,
      isNew: shouldSave ? prev === 0 : false,
      isPreview: !shouldSave,
    };
  }

  window.LabCards = {
    PACKS,
    ALL_CARDS,
    CARD_MAP,
    PACK_MAP,
    PACK_BACK_THEMES,
    getPackBackTheme,
    resolveImg,
    loadCollection,
    getCount,
    getStats,
    drawOne,
  };
})();
