/**
 * 零依赖本地预览服务（21 周全栈学习工作区专用）
 *
 * 用法（在工作区根目录）：
 *   node tools/serve.mjs          # 默认 8080 端口
 *   node tools/serve.mjs 8090     # 指定端口
 *
 * 然后浏览器打开： http://127.0.0.1:8080/
 * 改完文件保存 → 浏览器按 F5 即可看到效果（比 file:// 好，没有 CORS 问题）
 *
 * 为什么不用 file:// 直接双击打开？
 *   html 里用 <script type="module"> + importmap 引 CDN 时，file:// 会因为
 *   跨域策略被拦，报 "CORS policy ... origin 'null'"，初学者很容易卡在这。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.argv[2] || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ktx2': 'image/ktx2',
  '.hdr': 'image/vnd.radiance',
  '.wasm': 'application/wasm',
  '.map': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const SKIP = new Set(['node_modules', '.git', '.npm-cache', '.pnpm-store', '.acl-recovery']);

function listDir(dirPath, urlPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && !SKIP.has(e.name))
    .sort((a, b) => (b.isDirectory() - a.isDirectory()) || a.name.localeCompare(b.name));

  const base = urlPath.endsWith('/') ? urlPath : urlPath + '/';
  const rows = entries.map((e) => {
    const name = e.isDirectory() ? e.name + '/' : e.name;
    const href = encodeURI(base + e.name + (e.isDirectory() ? '/' : ''));
    return `<li><a href="${href}">${name}</a></li>`;
  }).join('\n');

  const parent = urlPath === '/' ? '' : `<li><a href="${encodeURI(path.posix.dirname(urlPath.replace(/\/$/, '')) || '/')}">..</a></li>`;
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<title>${urlPath}</title>
<style>body{font:14px/1.7 system-ui,-apple-system,"Microsoft YaHei",sans-serif;background:#111;color:#ddd;padding:24px}
a{color:#4ea1ff;text-decoration:none}a:hover{text-decoration:underline}li{list-style:none;padding:2px 0}
h1{font-size:16px;color:#888;font-weight:400}</style></head><body>
<h1>📂 ${urlPath}</h1><ul>${parent}${rows}</ul></body></html>`;
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    let filePath = path.join(ROOT, urlPath);

    // 防目录穿越
    if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('403 越界访问');
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 找不到：' + urlPath);
    }

    if (fs.statSync(filePath).isDirectory()) {
      if (!urlPath.endsWith('/')) {
        res.writeHead(301, { Location: encodeURI(urlPath + '/') });
        return res.end();
      }
      const html = listDir(filePath, urlPath);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(html);
    }

    const data = fs.readFileSync(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store', // 学习用：永远不缓存，改完 F5 立刻生效
    });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500 ' + String(err));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`✅ 预览服务已启动`);
  console.log(`   根目录：${ROOT}`);
  console.log(`   打开：  http://127.0.0.1:${PORT}/`);
  console.log(`   Day 1： http://127.0.0.1:${PORT}/code/w01-native-three/`);
  console.log(`   停止：  Ctrl+C 或让我帮你停`);
});
