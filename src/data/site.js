export const SITE = {
  name: 'MindCraft',
  nameZh: '认知升级 · 思维模型与底层逻辑',
  shortName: '认知升级',
  taglineEn: 'Think Clearly. Understand Deeply. Decide Better.',
  taglineZh: '看清问题本质，建立自己的思考系统。',
  description:
    'MindCraft 是一个面向普通人的认知升级知识平台：用严谨而好读的中文文章，讲清认知科学、思维模型、底层逻辑、批判性思维、决策科学与个人成长，并提供可以实际使用的思考工具。',
  url: 'https://steque.github.io/mindcraft/',
  repo: 'https://github.com/steque/mindcraft',
  author: 'MindCraft 编辑部',
  since: 2026,
  reminder:
    '思维模型是帮助我们理解现实的工具，而不是现实本身。任何模型都有适用范围，也有解释不了的问题。真正的独立思考，是持续用证据检验自己的理解。'
};

export const NAV_ITEMS = [
  { label: '首页', href: '' },
  { label: '认知基础', href: 'categories/cognition/' },
  { label: '思维模型', href: 'categories/mental-models/' },
  { label: '底层逻辑', href: 'categories/underlying-logic/' },
  { label: '心理学', href: 'categories/psychology/' },
  { label: '决策思维', href: 'categories/decision/' },
  { label: '系统思考', href: 'categories/systems-thinking/' },
  { label: '学习方法', href: 'categories/learning/' },
  { label: '现实应用', href: 'categories/application/' },
  { label: '书籍与人物', href: 'books/' },
  { label: '工具箱', href: 'tools/' }
];

export const FOOTER_LINKS = {
  explore: [
    { label: '全部文章', href: 'articles/' },
    { label: '经典书籍与资源', href: 'books/' },
    { label: '认知工具实验室', href: 'tools/' },
    { label: '我的收藏', href: 'favorites/' },
    { label: '关于 MindCraft', href: 'about/' }
  ],
  practice: [
    { label: '思维模型选择器', href: 'tools/#model-selector' },
    { label: '认知偏差自测', href: 'tools/#bias-quiz' },
    { label: '决策分析器', href: 'tools/#decision-analyzer' },
    { label: '决策日志', href: 'tools/#decision-journal' },
    { label: '每周认知练习', href: 'tools/#weekly-practice' }
  ]
};
