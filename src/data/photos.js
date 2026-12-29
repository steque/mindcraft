/**
 * 本地摄影图片清单与署名信息。
 * 所有图片均来自 Wikimedia Commons，版权状态为公共领域或 CC0 / CC BY 系列；
 * 已下载到 public/images/photos/ 并转为压缩 WebP，不在页面中引用外链图片。
 */
export const PHOTOS = {
  heroLibrary: {
    file: 'library-portico.webp',
    title: 'The Portico Library Reading Room',
    author: 'Michael D Beckwith',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    source: 'https://commons.wikimedia.org/wiki/File:The_Portico_Library_Reading_Room.jpg',
    alt: '波蒂科图书馆阅览室：深色木书架、暖色台灯、吊灯与皮椅构成的安静阅读空间'
  },
  mainHall: {
    file: 'library-main-hall.webp',
    title: 'LOC Main Reading Room Highsmith',
    author: 'Carol M. Highsmith / Library of Congress',
    license: 'Public domain',
    licenseUrl: 'https://www.loc.gov/free-to-use/',
    source: 'https://commons.wikimedia.org/wiki/File:LOC_Main_Reading_Room_Highsmith.jpg',
    alt: '美国国会图书馆主阅览室的穹顶、拱窗与环形阅览桌'
  },
  laboratory: {
    file: 'lab-researcher.webp',
    title: 'Researcher at work in her laboratory',
    author: 'axventura',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Researcher_at_work_in_her_laboratory.jpg',
    alt: '一位科研人员在实验室超净工作台前专注操作，蓝色手套在冷色灯光下格外醒目'
  },
  galaxy: {
    file: 'observing-galaxy.webp',
    title: 'Admiring the Galaxy',
    author: 'ESO / A. Fitzsimmons',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Admiring_the_Galaxy.jpg',
    alt: '一个人站在星空下仰望银河，地平线泛着微光'
  },
  telescope: {
    file: 'science-telescope.webp',
    title: 'ESO-VLT-Laser-phot-33a-07',
    author: 'ESO / Y. Beletsky',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    source: 'https://commons.wikimedia.org/wiki/File:ESO-VLT-Laser-phot-33a-07.jpg',
    alt: '欧洲南方天文台甚大望远镜的激光导星射向银河，星空与观测圆顶同框'
  },
  readingVintage: {
    file: 'reading-vintage.webp',
    title: 'Reading a vintage book while relaxing indoors',
    author: 'Shixart1985',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Reading_a_vintage_book_while_relaxing_indoors.jpg',
    alt: '一个人倚在沙发里读一本旧书，手指停在泛黄的书页上'
  },
  readingCouch: {
    file: 'reading-couch.webp',
    title: 'Reading a book while sitting on a couch',
    author: 'Shixart1985',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Reading_a_book_while_sitting_on_a_couch.jpg',
    alt: '一位读者坐在沙发上低头阅读，窗边的自然光落在书页和侧脸上'
  },
  qarawiyine: {
    file: 'library-qarawiyine.webp',
    title: 'Qarawiyine library reading room (edited)',
    author: 'Maureen from Buffalo, USA（Robert Prazeres 修整）',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Qarawiyine_library_reading_room_(589089843)_(edited).jpg',
    alt: '卡鲁因图书馆阅览室：白色拱门、木格窗与深色木桌椅'
  },
  chetham: {
    file: 'library-chetham.webp',
    title: 'Chetham’s Library Reading Room',
    author: 'Michael D Beckwith',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Chethams_Library_Reading_Room.jpg',
    alt: '切塔姆图书馆阅览室：木构拱顶、吊灯、长桌与红色座椅'
  },
  chartes: {
    file: 'library-chartes.webp',
    title: 'École des chartes – Library reading-room',
    author: 'Marie-Lan Nguyen',
    license: 'CC BY 2.5',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/',
    source: 'https://commons.wikimedia.org/wiki/File:Ecole_des_chartes_-_Library_reading-room.jpg',
    alt: '法国文献学院阅览室：高窗、长桌、电脑与正在查阅资料的读者'
  }
};

export const photoUrl = (key) => `images/photos/${PHOTOS[key].file}`;
