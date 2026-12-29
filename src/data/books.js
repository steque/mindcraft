/**
 * 18 本推荐书目。中文书名优先采用有可靠依据的通行译名；
 * 暂无通行简体中文版的，明确标注“中文暂译”。
 * 书籍封面为项目原创 SVG 文字封面（见 public/images/covers/），不是出版社原封面。
 */
export const BOOKS = [
  {
    id: 'great-mental-models',
    order: 1,
    cn: '中文暂译《伟大的思维模型》',
    en: 'The Great Mental Models',
    author: 'Shane Parrish（第一卷与 Rhiannon Beaubien 合著）',
    year: '2019 年起分卷出版',
    category: '思维模型',
    stage: '起步',
    core: '用一组跨学科的基础模型，帮助读者在日常判断中看到被忽略的变量。第一卷从地图与疆域、能力圈、第一性原理、思想实验等概念讲起。',
    points: [
      '模型是对现实的有意简化，不是现实本身；使用前先问它省略了什么。',
      '每个模型都有边界，多模型交叉比押注单一模型更稳健。',
      '书中的案例适合作为“模型索引”，真正的掌握仍要靠在自己的问题上反复使用。'
    ],
    audience: '刚开始接触思维模型、希望有一份清晰入口的读者。',
    orderNote: '可作为全套书目的第 1 本；先读第一卷，再按兴趣选读后续分卷。',
    related: ['what-are-mental-models', 'first-principles-thinking'],
    palette: ['#29483D', '#F3EFE3', '#D58A52']
  },
  {
    id: 'thinking-fast-and-slow',
    order: 2,
    cn: '《思考，快与慢》',
    en: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    year: '2011',
    category: '判断与决策',
    stage: '起步',
    core: '卡尼曼总结数十年关于启发式、偏差与前景理论的研究，解释直觉判断何时高效、何时系统性地出错。',
    points: [
      '“系统 1 / 系统 2”是帮助理解的比喻，不是大脑中两个独立的解剖区域。',
      '偏差不是愚蠢的证据，而是快速启发式在特定环境中的副作用。',
      '书中部分研究（尤其社会启动效应等）在后续重复验证中存在争议，阅读时应把经典发现与可重复性讨论分开看。'
    ],
    audience: '希望系统了解人类判断机制的读者；不需要统计学基础。',
    orderNote: '第 2 本。篇幅较长，可先读第 1、3、4 部分；读完后用《清醒思考的艺术》做轻量复习。',
    related: ['common-cognitive-biases', 'daniel-kahneman-judgment'],
    palette: ['#E8DFD0', '#202923', '#8A5A2B']
  },
  {
    id: 'scout-mindset',
    order: 3,
    cn: '中文暂译《探索者心态》（又译《侦察兵心态》）',
    en: 'The Scout Mindset',
    author: 'Julia Galef',
    year: '2021',
    category: '批判性思维',
    stage: '起步',
    core: '加莱夫用“士兵心态”与“侦察兵心态”的对比，讨论我们为什么更想捍卫立场，以及如何更准确地看见现实。',
    points: [
      '探索者心态不是没有立场，而是把“看清事实”放在“保护自我形象”之前。',
      '书中给出识别自我欺骗、应对身份威胁和进行校准的具体练习。',
      '这是一种需要练习的取向，而不是非此即彼的人格分类。'
    ],
    audience: '容易在争论中陷入立场防御，或希望提升判断校准度的读者。',
    orderNote: '第 3 本，适合与《思考，快与慢》对照阅读：一本讲偏差如何发生，一本讲如何对待偏差。',
    related: ['julia-galef-scout-mindset', 'argue-for-truth'],
    palette: ['#F1E7D6', '#29483D', '#C6A66A']
  },
  {
    id: 'poor-charlies-almanack',
    order: 4,
    cn: '《穷查理宝典》',
    en: 'Poor Charlie’s Almanack',
    author: 'Charlie Munger（Peter D. Kaufman 编）',
    year: '2005 初版；2023 Stripe Press 扩充版',
    category: '思维模型',
    stage: '进阶',
    core: '收录芒格的演讲、访谈与文章，核心是“多元思维模型格栅”、逆向思考、激励机制与能力圈。',
    points: [
      '芒格强调从多个学科借用真正有用的模型，而不是把世界塞进单一学科。',
      '“反过来想”和“研究怎样失败”贯穿他的投资与人生判断。',
      '这是特定投资者与时代的经验总结，不是保证成功的操作手册；应带着批判眼光区分原则与具体判断。'
    ],
    audience: '已了解基础模型，希望看到模型如何在投资与商业中长期实践的读者。',
    orderNote: '第 4 本。优先读第十一讲（人类误判心理学）与关于世俗智慧、逆向思维的篇章。',
    related: ['charlie-munger-mental-models', 'inversion-thinking'],
    palette: ['#3B2F2A', '#F3EADF', '#C6A66A']
  },
  {
    id: 'superforecasting',
    order: 5,
    cn: '《超预测：预见未来的艺术和科学》',
    en: 'Superforecasting',
    author: 'Philip Tetlock、Dan Gardner',
    year: '2015',
    category: '决策与预测',
    stage: '起步',
    core: '基于 Good Judgment Project 等预测竞赛，描述“超级预测者”如何用概率语言、频繁小幅更新和细致拆解问题来提升预测准确度。',
    points: [
      '把判断表达为概率，而不是“会/不会”。',
      '优秀预测者更像狐狸：愿意从多个视角看问题，并随新证据不断微调。',
      '他们的优势来自训练、反馈与团队协作，不是某种神秘天赋。'
    ],
    audience: '希望用概率思维改善工作预测、规划与判断的读者。',
    orderNote: '第 5 本，与《思考，快与慢》搭配；读后建议在 Good Judgment Open 一类公开平台上做校准练习。',
    related: ['probabilistic-thinking', 'bayesian-thinking'],
    palette: ['#223B4A', '#F4EFE5', '#D58A52']
  },
  {
    id: 'fifth-discipline',
    order: 6,
    cn: '《第五项修炼：学习型组织的艺术与实践》',
    en: 'The Fifth Discipline',
    author: 'Peter M. Senge',
    year: '1990（后有修订版）',
    category: '系统思考',
    stage: '进阶',
    core: '把系统动力学带进组织学习，提出系统思考、自我超越、改善心智模式、共同愿景与团队学习五项修炼。',
    points: [
      '看见“结构”而非只怪个人，是系统思考的核心转向。',
      '反馈回路、延迟与心智模式，会持续制造“越努力越糟”的组织困境。',
      '书中的组织案例带有时代背景，阅读时应把原则与具体工具分开评估。'
    ],
    audience: '管理者、创业者，以及想理解组织层面系统思考的读者。',
    orderNote: '第 6 本。与《系统之美》一起读：先读《系统之美》建立概念，再读本书看组织应用。',
    related: ['what-is-systems-thinking', 'feedback-loops-systems'],
    palette: ['#2F5D62', '#F1EEE4', '#E0B37A']
  },
  {
    id: 'thinking-in-systems',
    order: 7,
    cn: '《系统之美：决策者的系统思考》',
    en: 'Thinking in Systems: A Primer',
    author: 'Donella H. Meadows',
    year: '2008（遗著）',
    category: '系统思考',
    stage: '起步',
    core: '梅多斯用清晰、克制的语言介绍存量、流量、反馈、延迟、系统陷阱与杠杆点，是系统思考最友好的入门书。',
    points: [
      '系统的行为很大程度上来自结构，而不只是参与者的意图。',
      '“杠杆点”越靠后（目标、范式、超越范式）往往越有效，但也越难改变。',
      '系统模型是帮助思考的简化，不是可以精确预测一切的机器。'
    ],
    audience: '所有希望理解“为什么问题总在重复”的读者。',
    orderNote: '可与第 6 本《第五项修炼》并行；它是整个系统思考栏目的首选读物。',
    related: ['donella-meadows-systems-thinking', 'leverage-points'],
    palette: ['#DDE8E3', '#1F3B36', '#D58A52']
  },
  {
    id: 'black-swan',
    order: 8,
    cn: '《黑天鹅：如何应对不可预知的未来》',
    en: 'The Black Swan',
    author: 'Nassim Nicholas Taleb',
    year: '2007（后有扩充版）',
    category: '风险与不确定性',
    stage: '进阶',
    core: '塔勒布讨论高度不可能、影响巨大且事后可解释的事件，批评用正态分布思维处理现实风险的做法。',
    points: [
      '要在意的是“影响大小”，而不仅是“发生概率”。',
      '叙事谬误让我们在事后把随机事件讲成必然。',
      '书中观点锋利但论战性强，部分经验主张存在争议；应把洞见与夸张表达分开。'
    ],
    audience: '对风险管理、金融、复杂系统与概率感兴趣的读者。',
    orderNote: '第 8 本，建议先读《随机漫步的傻瓜》再读本书；与《超预测》对读，能看到关于可预测性的不同立场。',
    related: ['nassim-taleb-uncertainty', 'risk-and-uncertainty'],
    palette: ['#191919', '#F2EFE9', '#C6A66A']
  },
  {
    id: 'fooled-by-randomness',
    order: 9,
    cn: '《随机漫步的傻瓜》',
    en: 'Fooled by Randomness',
    author: 'Nassim Nicholas Taleb',
    year: '2001（后有修订版）',
    category: '风险与不确定性',
    stage: '进阶',
    core: '通过交易员与市场的故事，说明我们多么容易把运气误当成能力，把随机结果编成因果故事。',
    points: [
      '在短期结果中，运气常常压过能力；评价决策需要看长期、看过程。',
      '“存活者偏差”让我们只看到赢家，看不到被随机性淘汰的人。',
      '本书更像思想随笔而非严谨教科书，论证方式以例证和讽刺为主。'
    ],
    audience: '喜欢叙事型思想读物、对概率与投资判断有兴趣的读者。',
    orderNote: '第 7 本（在《黑天鹅》之前读），可配合《决策与判断》栏目中的结果偏差文章。',
    related: ['hindsight-and-outcome-bias', 'probabilistic-thinking'],
    palette: ['#2D3A3A', '#EFE9DD', '#D58A52']
  },
  {
    id: 'art-of-thinking-clearly',
    order: 10,
    cn: '《清醒思考的艺术》',
    en: 'The Art of Thinking Clearly',
    author: 'Rolf Dobelli',
    year: '2011（英文版 2013）',
    category: '认知偏差',
    stage: '起步',
    core: '用 99 个短小章节介绍常见思维错误，每篇以一个故事或现象说明一种偏差。',
    points: [
      '适合作为偏差清单和复习材料，碎片时间即可阅读。',
      '每章篇幅很短，对研究细节和适用条件的呈现有限。',
      '不要把每个故事都当成严格实验证据；遇到重要判断，应回到原始研究或权威综述。'
    ],
    audience: '刚接触认知偏差、希望快速建立词汇表的读者。',
    orderNote: '第 10 本，或作为《思考，快与慢》的伴读；不建议把它当作唯一的心理学依据。',
    related: ['common-cognitive-biases', 'confirmation-bias'],
    palette: ['#F3E6D8', '#5B3A29', '#29483D']
  },
  {
    id: 'how-to-read-a-book',
    order: 11,
    cn: '《如何阅读一本书》',
    en: 'How to Read a Book',
    author: 'Mortimer J. Adler、Charles Van Doren',
    year: '1940 初版；1972 修订版',
    category: '阅读方法',
    stage: '起步',
    core: '把阅读分为基础阅读、检视阅读、分析阅读与主题阅读四个层次，强调主动提问与与作者对话。',
    points: [
      '好的阅读是主动的：带着问题读，而不是被动接收信息。',
      '检视阅读帮助你先判断一本书值不值得精读。',
      '成书年代较早，选书范围与媒介环境已变化；方法仍可迁移，但不必机械照搬所有规则。'
    ],
    audience: '想从“读完就忘”转向“读得懂、用得上”的读者。',
    orderNote: '第 11 本，可放在学习类书目之前读，为后续阅读建立方法。',
    related: ['reading-to-action', 'personal-learning-system'],
    palette: ['#EFE4D2', '#3A3028', '#9A5742']
  },
  {
    id: 'make-it-stick',
    order: 12,
    cn: '《认知天性：让学习轻而易举的心理学规律》',
    en: 'Make It Stick: The Science of Successful Learning',
    author: 'Peter C. Brown、Henry L. Roediger III、Mark A. McDaniel',
    year: '2014',
    category: '学习科学',
    stage: '起步',
    core: '用研究故事说明为什么主动回忆、间隔练习、交错练习和生成性学习比反复阅读更有效。',
    points: [
      '让学习“感觉更吃力”的合意困难，往往带来更持久的记忆。',
      '频繁测验自己不是评估手段，而是学习本身。',
      '书中部分故事经过叙事化处理，但核心结论与认知心理学研究一致。'
    ],
    audience: '学生、职场学习者、希望改进学习方法的任何人。',
    orderNote: '第 12 本，学习科学首选；读后立刻选一门正在学的内容实践“主动回忆 + 间隔复习”。',
    related: ['spaced-repetition-retrieval', 'personal-learning-system'],
    palette: ['#E7ECE2', '#26402F', '#D58A52']
  },
  {
    id: 'a-mind-for-numbers',
    order: 13,
    cn: '《学习之道》',
    en: 'A Mind for Numbers: How to Excel at Math and Science (Even If You Flunked Algebra)',
    author: 'Barbara Oakley',
    year: '2014',
    category: '学习科学',
    stage: '起步',
    core: '从“专注模式 / 发散模式”、组块化、拖延与记忆出发，给理工科学习者一套可执行的学习策略。',
    points: [
      '先理解概念组块，再通过练习让组块可以自动调用。',
      '遇到卡壳时暂时切换任务，让发散模式帮助建立远距离连接。',
      '“番茄工作法”和克服拖延的建议很实用，但个体差异较大，需要自己试验。'
    ],
    audience: '被数学、理工科或技能学习卡住，想改善学习习惯的读者。',
    orderNote: '第 13 本，与《认知天性》互补：一本偏学习原则，一本偏可操作的日常策略。',
    related: ['deliberate-practice', 'personal-learning-system'],
    palette: ['#E4EAF2', '#223A5E', '#D58A52']
  },
  {
    id: 'beginning-of-infinity',
    order: 14,
    cn: '《无穷的开始：世界进步的本源》',
    en: 'The Beginning of Infinity',
    author: 'David Deutsch',
    year: '2011',
    category: '科学哲学',
    stage: '深潜',
    core: '多伊奇以“好的解释”为主线，讨论知识如何增长、为什么问题可解、以及乐观主义的认识论基础。',
    points: [
      '知识来自对解释的猜想与批评，而不是从经验中被动归纳。',
      '所有问题都可能可解，只要拥有正确的知识；这是一种关于问题可解性的论题，不是对具体结果的保证。',
      '全书雄心很大、论证密集，部分观点在哲学界有争议，适合带着反驳欲望阅读。'
    ],
    audience: '对科学哲学、知识增长与文明进步有兴趣，并愿意慢慢啃的读者。',
    orderNote: '第 16 本（深潜阶段）。建议先读《科学革命的结构》与波普尔相关章节，再进入本书。',
    related: ['scientific-method', 'epistemology'],
    palette: ['#1F2F45', '#F2EFE7', '#C6A66A']
  },
  {
    id: 'righteous-mind',
    order: 15,
    cn: '《正义之心：为什么人们总是坚持“我对你错”》',
    en: 'The Righteous Mind: Why Good People Are Divided by Politics and Religion',
    author: 'Jonathan Haidt',
    year: '2012',
    category: '道德心理学',
    stage: '进阶',
    core: '海特提出道德直觉先于道德推理，并用“六种道德基础”解释不同群体为何在价值问题上难以互相理解。',
    points: [
      '很多分歧不是事实之争，而是直觉与价值权重不同。',
      '“象与骑象人”的比喻强调直觉的首要地位，但理性并非毫无作用，它可以在人际间说服与反思。',
      '书中的框架是解释性理论，部分分类与政治相关推断仍有学术争论。'
    ],
    audience: '希望理解价值分歧、改善沟通与减少群体对立的读者。',
    orderNote: '第 15 本，可与《批判性思维》栏目搭配，提醒我们：逻辑并不能解决所有分歧。',
    related: ['psychology-communication', 'argue-for-truth'],
    palette: ['#5B3A36', '#F3ECE1', '#C6A66A']
  },
  {
    id: 'influence',
    order: 16,
    cn: '《影响力》',
    en: 'Influence: The Psychology of Persuasion',
    author: 'Robert B. Cialdini',
    year: '1984 初版；2021 扩充版',
    category: '社会心理学',
    stage: '起步',
    core: '西奥迪尼总结互惠、承诺与一致、社会认同、喜好、权威、稀缺等说服原则，并讨论如何识别与抵御不当影响。',
    points: [
      '这些原则大多利用的是正常心理捷径，本身并无善恶，关键在于使用方式。',
      '了解影响力首先是防御工具：意识到自己正在被哪种线索推动。',
      '2021 年版增加了“联盟感”等新内容；书中的原则需要结合具体情境判断，不能当作操控公式。'
    ],
    audience: '希望提升沟通说服力，同时减少被营销与话术操纵的读者。',
    orderNote: '第 14 本，与心理学栏目的从众、说服内容搭配阅读。',
    related: ['psychology-communication', 'common-cognitive-biases'],
    palette: ['#7A2E2A', '#F4EBDD', '#E0B37A']
  },
  {
    id: 'structure-of-scientific-revolutions',
    order: 17,
    cn: '《科学革命的结构》',
    en: 'The Structure of Scientific Revolutions',
    author: 'Thomas S. Kuhn',
    year: '1962（后有扩充版）',
    category: '科学哲学',
    stage: '进阶',
    core: '库恩用“范式”“常规科学”“反常”“危机”“革命”描述科学如何变化，挑战了科学知识线性累积的图景。',
    points: [
      '科学共同体在范式中工作，反常积累可能引发危机与范式转换。',
      '“不可通约性”等概念常被简化误读；库恩本人也多次澄清其含义。',
      '本书是历史与哲学解释，不意味着科学只是任意的共识或权力游戏。'
    ],
    audience: '对科学方法、知识进步与科学史感兴趣的读者。',
    orderNote: '第 17 本（深潜阶段），可与《无穷的开始》形成对照：一个强调范式转换，一个强调问题与解释的连续性。',
    related: ['scientific-method', 'epistemology'],
    palette: ['#2E3B33', '#F0EADF', '#C6A66A']
  },
  {
    id: 'critical-thinking-creativity',
    order: 18,
    cn: '中文暂译《批判性思维与创造力导论》',
    en: 'An Introduction to Critical Thinking and Creativity: Think More, Think Better',
    author: 'Joe Y. F. Lau（刘彦方）',
    year: '2011',
    category: '批判性思维',
    stage: '起步',
    core: '香港大学刘彦方教授为初学者编写的批判性思维教材，覆盖论证分析、逻辑谬误、科学推理、认知偏差与创造力。',
    points: [
      '强调“批判性思维”既包括挑错，也包括建设性地生成更好的想法。',
      '结构清晰，配有大量练习，适合自学。',
      '教材以西方逻辑与论证传统为主，跨文化沟通与情绪维度需要读者自行补充。'
    ],
    audience: '想系统入门批判性思维、需要练习题巩固的读者。',
    orderNote: '第 18 本，也可作为批判性思维栏目的配套练习册，按章做练习比通读更有效。',
    related: ['what-is-critical-thinking', 'logical-fallacies'],
    palette: ['#3F3A5E', '#F2EEE7', '#D58A52']
  }
];

export const BOOK_MAP = Object.fromEntries(BOOKS.map((b) => [b.id, b]));

export const READING_STAGES = [
  {
    id: '起步',
    title: '第一阶段 · 先拿到地图',
    desc: '先建立“人会怎样出错、如何学习、如何表达不确定性”的基本框架。不必一次读完，挑 3 本开始即可。',
    books: ['great-mental-models', 'thinking-fast-and-slow', 'scout-mindset', 'superforecasting', 'thinking-in-systems', 'make-it-stick']
  },
  {
    id: '进阶',
    title: '第二阶段 · 把模型放进真实系统',
    desc: '在有了基础词汇后，再看模型如何被用于投资、组织、风险与社会互动。这个阶段最重要的是带着自己的问题读。',
    books: ['poor-charlies-almanack', 'fifth-discipline', 'black-swan', 'fooled-by-randomness', 'art-of-thinking-clearly', 'influence', 'righteous-mind']
  },
  {
    id: '深潜',
    title: '第三阶段 · 追问知识如何增长',
    desc: '进入科学哲学与方法论，练习区分“我相信”与“有理由相信”，并容忍那些暂时无法被简单结论安放的问题。',
    books: ['how-to-read-a-book', 'a-mind-for-numbers', 'beginning-of-infinity', 'structure-of-scientific-revolutions', 'critical-thinking-creativity']
  }
];

/** 阅读顺序（1–18）与阶段独立；列表按 order 排序即可作为初版顺序。 */
export const READING_ORDER_NOTE =
  '如果只读五本，建议按这个顺序：《认知天性》→《思考，快与慢》→《探索者心态》→《系统之美》→《超预测》。先学会学习，再理解偏差，然后练习诚实、系统与校准。';
