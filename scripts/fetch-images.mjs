#!/usr/bin/env node
/**
 * 重新下载并处理站点使用的公共领域 / CC 授权摄影图片（可选脚本）。
 * 需要：curl、sharp。运行：npm run assets:images
 * 图片来源与授权信息见 src/data/photos.js 与 ASSETS.md。
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const photoDir = join(root, 'public', 'images', 'photos');
const tmpDir = join(tmpdir(), 'mindcraft-photo-src');
mkdirSync(photoDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const jobs = [
  {
    id: 'library-portico',
    url: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/The_Portico_Library_Reading_Room.jpg',
    out: 'library-portico.webp', width: 1200, height: 1500, position: 'centre', quality: 80
  },
  {
    id: 'library-main-hall',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/LOC_Main_Reading_Room_Highsmith.jpg',
    out: 'library-main-hall.webp', width: 1600, height: 1000, position: 'centre', quality: 78
  },
  {
    id: 'lab-researcher',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Researcher_at_work_in_her_laboratory.jpg',
    out: 'lab-researcher.webp', width: 1400, height: 933, position: 'centre', quality: 78
  },
  {
    id: 'observing-galaxy',
    url: 'https://upload.wikimedia.org/wikipedia/commons/1/17/Admiring_the_Galaxy.jpg',
    out: 'observing-galaxy.webp', width: 1600, height: 1067, position: 'centre', quality: 78
  },
  {
    id: 'science-telescope',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/43/ESO-VLT-Laser-phot-33a-07.jpg',
    out: 'science-telescope.webp', width: 1600, height: 1067, position: 'centre', quality: 78
  },
  {
    id: 'reading-vintage',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Reading_a_vintage_book_while_relaxing_indoors.jpg',
    out: 'reading-vintage.webp', width: 1400, height: 933, position: 'centre', quality: 78
  },
  {
    id: 'reading-couch',
    url: 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Reading_a_book_while_sitting_on_a_couch.jpg',
    out: 'reading-couch.webp', width: 1400, height: 933, position: 'centre', quality: 78
  },
  {
    id: 'library-qarawiyine',
    url: 'https://upload.wikimedia.org/wikipedia/commons/c/cf/Qarawiyine_library_reading_room_%28589089843%29_%28edited%29.jpg',
    out: 'library-qarawiyine.webp', width: 1400, height: 1024, position: 'centre', quality: 78
  },
  {
    id: 'library-chetham',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Chethams_Library_Reading_Room.jpg',
    out: 'library-chetham.webp', width: 1400, height: 933, position: 'centre', quality: 78
  },
  {
    id: 'library-chartes',
    url: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Ecole_des_chartes_-_Library_reading-room.jpg',
    out: 'library-chartes.webp', width: 1400, height: 933, position: 'centre', quality: 78
  }
];

function download(url, dest) {
  if (existsSync(dest)) return;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      execFileSync('curl', [
        '-sS', '-L', '--retry', '3', '--retry-all-errors', '--retry-delay', '2',
        '-m', '180', '-A', 'MindCraftSiteBuilder/1.0 (educational project)', '-o', dest, url
      ], { stdio: 'pipe' });
      if (existsSync(dest)) return;
    } catch (err) {
      console.warn(`下载失败（第 ${attempt} 次）：${url}`);
    }
  }
  throw new Error(`无法下载图片：${url}`);
}

let total = 0;
for (const job of jobs) {
  const src = join(tmpDir, `${job.id}.jpg`);
  const out = join(photoDir, job.out);
  download(job.url, src);
  await sharp(src)
    .rotate()
    .resize(job.width, job.height, { fit: 'cover', position: job.position })
    .webp({ quality: job.quality, effort: 5 })
    .toFile(out);
  total += 1;
  console.log(`✓ ${job.out}`);
}

// 生成 1200×630 的 Open Graph 分享图（底图：Portico Library，CC0）
const ogBase = await sharp(join(photoDir, 'library-portico.webp'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .toBuffer();
const overlay = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ogGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1C332B" stop-opacity="0.97"/>
      <stop offset="0.62" stop-color="#1C332B" stop-opacity="0.90"/>
      <stop offset="1" stop-color="#1C332B" stop-opacity="0.20"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#ogGrad)"/>
  <rect x="64" y="72" width="54" height="2" fill="#D58A52"/>
  <text x="132" y="80" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" letter-spacing="3" fill="#C6A66A">MIND CRAFT · 认知升级知识平台</text>
  <text x="64" y="206" font-family="SimSun, Songti SC, serif" font-size="68" font-weight="700" fill="#F7F7F3">看清问题本质，</text>
  <text x="64" y="296" font-family="SimSun, Songti SC, serif" font-size="68" font-weight="700" fill="#F7F7F3">建立自己的思考系统。</text>
  <text x="64" y="368" font-family="Georgia, serif" font-size="25" font-style="italic" fill="#D9D5C8">Think Clearly. Understand Deeply. Decide Better.</text>
  <line x1="64" y1="420" x2="620" y2="420" stroke="#F7F7F3" stroke-opacity="0.24"/>
  <text x="64" y="466" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="23" fill="#E9E6DC">思维模型 · 底层逻辑 · 批判性思维 · 决策科学</text>
  <text x="64" y="556" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="20" fill="#C6A66A">10 个栏目  /  60 篇深度文章  /  8 个思考工具  /  18 本经典</text>
  <text x="64" y="600" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="17" fill="#F7F7F3" fill-opacity="0.62">steque.github.io/mindcraft</text>
</svg>`);
await sharp(ogBase)
  .composite([{ input: overlay }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(join(root, 'public', 'images', 'og-cover.jpg'));

console.log(`完成 ${total} 张照片与 1 张 OG 分享图。`);
if (existsSync(tmpDir)) rmSync(tmpDir, { recursive: true, force: true });
