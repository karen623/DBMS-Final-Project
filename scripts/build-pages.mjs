// 產生 GitHub Pages 展示版：node scripts/build-pages.mjs（或 npm run build:pages）
// 將 server/views/StartPage 複製到 docs/，把根目錄絕對路徑改為相對路徑，並載入 demo/mock-api.js。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'server/views/StartPage');
const out = path.join(root, 'docs');
const KEEP = new Set(['screenshots']); // README 用的截圖，不要清掉

fs.mkdirSync(out, { recursive: true });
for (const name of fs.readdirSync(out)) {
  if (!KEEP.has(name)) fs.rmSync(path.join(out, name), { recursive: true });
}

function rewrite(text) {
  return text
    // Pages 網址是 /<repo>/，所以 "/contests.html" 必須改成 "contests.html"
    .replace(/(["'`])\/(?=[\w-]+\.(?:html|js|css|png)\b)/g, '$1')
    // team.html 已被移除，舊連結導回競賽首頁
    .replace(/(["'`])team\.html/g, '$1contests.html');
}

function copy(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const a = path.join(from, entry.name), b = path.join(to, entry.name);
    if (entry.isDirectory()) copy(a, b);
    else if (entry.name.endsWith('.html')) {
      const html = rewrite(fs.readFileSync(a, 'utf8'));
      if (!/<head[^>]*>/i.test(html)) throw new Error(`${entry.name} 沒有 <head>，無法載入模擬 API`);
      // 部分頁面沒有 viewport，手機會用桌面寬度縮小顯示，這裡一併補上
      const viewport = /name=["']viewport["']/i.test(html) ? '' : '\n  <meta name="viewport" content="width=device-width, initial-scale=1">';
      fs.writeFileSync(b, html.replace(/<head[^>]*>/i, m => `${m}${viewport}\n  <script src="mock-api.js"></script>`));
    } else if (/\.(js|css)$/.test(entry.name)) fs.writeFileSync(b, rewrite(fs.readFileSync(a, 'utf8')));
    else fs.copyFileSync(a, b);
  }
}

copy(src, out);
fs.copyFileSync(path.join(root, 'demo/mock-api.js'), path.join(out, 'mock-api.js'));
fs.copyFileSync(path.join(out, 'contests.html'), path.join(out, 'index.html'));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('✅ 展示版已輸出到 docs/');
