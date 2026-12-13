#!/usr/bin/env node
/**
 * Docker 镜像源体检工具
 * ------------------------------------------------------------------
 * 为什么需要它：国内 Docker 镜像源失效得非常快，而且有两种半死状态：
 *   A. manifest 能拉到，但镜像层（blob）被重定向到被墙的 CDN → docker pull 失败
 *   B. 只支持"registry 前缀"模式，不支持 registry-mirrors 模式
 * 只测 manifest 会误判为"可用"，所以这里一路测到 blob 的真实下载。
 *
 * 用法：
 *   node tools/check-docker-mirrors.mjs
 *   node tools/check-docker-mirrors.mjs https://xxx.yyy https://zzz
 *
 * 输出：每个源 ping / 鉴权 / manifest / 镜像层(blob) 四段结果
 */
const defaultMirrors = [
  'https://dockerproxy.net',
  'https://docker.xuanyuan.me',
  'https://docker.1ms.run',
  'https://docker.m.daocloud.io',
  'https://hub.rat.dev',
  'https://docker.1panel.live',
];

const MIRRORS = process.argv.slice(2).length ? process.argv.slice(2) : defaultMirrors;

const ACCEPT_INDEX = [
  'application/vnd.docker.distribution.manifest.list.v2+json',
  'application/vnd.oci.image.index.v1+json',
  'application/vnd.docker.distribution.manifest.v2+json',
  'application/vnd.oci.image.manifest.v1+json',
].join(', ');
const ACCEPT_V2 = 'application/vnd.docker.distribution.manifest.v2+json';
const ACCEPT_OCI = 'application/vnd.oci.image.manifest.v1+json';

function parseChallenge(header) {
  const p = {};
  for (const m of (header || '').slice(6).matchAll(/(\w+)="([^"]*)"/g)) p[m[1]] = m[2];
  return p;
}

async function tokenFor(params) {
  const u = new URL(params.realm);
  if (params.service) u.searchParams.set('service', params.service);
  if (params.scope) u.searchParams.set('scope', params.scope);
  const r = await fetch(u, { signal: AbortSignal.timeout(10000) });
  const j = await r.json();
  return j.token || j.access_token || '';
}

/** 带鉴权重试的请求：401 时换 token 再试一次 */
async function authedGet(url, accept) {
  let r = await fetch(url, { headers: { Accept: accept }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (r.status === 401) {
    const ch = parseChallenge(r.headers.get('www-authenticate'));
    if (ch && ch.params.realm) {
      const tk = await tokenFor(ch.params);
      r = await fetch(url, {
        headers: { Accept: accept, Authorization: 'Bearer ' + tk },
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
      });
    }
  }
  return r;
}

async function checkMirror(mirror, repo = 'alpine', tag = '3.20') {
  const out = { mirror, ping: '-', manifest: '-', blob: '-', verdict: 'FAIL' };
  const t0 = Date.now();
  try {
    const r0 = await fetch(mirror + '/v2/', { signal: AbortSignal.timeout(8000) });
    out.ping = r0.status; // 200 或 401 都算活着
    if (![200, 401].includes(r0.status)) return { ...out, ms: Date.now() - t0 };
  } catch (e) {
    out.ping = 'ERR ' + (e.cause?.code || e.name);
    return { ...out, ms: Date.now() - t0 };
  }

  // 1) manifest（可能是多架构 index）
  const mUrl = `${mirror}/v2/library/${repo}/manifests/${tag}`;
  let index;
  try {
    const r = await authedGet(mUrl, ACCEPT_INDEX);
    out.manifest = r.status;
    if (r.status !== 200) return { ...out, ms: Date.now() - t0 };
    index = await r.json();
  } catch (e) {
    out.manifest = 'ERR ' + (e.cause?.code || e.name);
    return { ...out, ms: Date.now() - t0 };
  }

  // 2) 找到真正的镜像 manifest，拿第一层 layer 的 digest
  let layerDigest = null;
  try {
    if (index.manifests) {
      const amd64 = index.manifests.find((m) => (m.platform?.architecture || 'amd64') === 'amd64') || index.manifests[0];
      const r2 = await authedGet(`${mirror}/v2/library/${repo}/manifests/${amd64.digest}`, [ACCEPT_V2, ACCEPT_OCI].join(', '));
      if (r2.status !== 200) return { ...out, manifest: 'sub ' + r2.status, ms: Date.now() - t0 };
      index = await r2.json();
    }
    layerDigest = index.layers?.[0]?.digest || null;
  } catch (e) {
    return { ...out, manifest: 'ERR ' + (e.cause?.code || e.name), ms: Date.now() - t0 };
  }
  if (!layerDigest) return { ...out, ms: Date.now() - t0 };

  // 3) 真实下载 1 字节镜像层 —— 这一步才能暴露"CDN 被墙"
  const bUrl = `${mirror}/v2/library/${repo}/blobs/${layerDigest}`;
  try {
    const r3 = await authedGet(bUrl, 'application/octet-stream');
    out.blob = r3.status;
    if (r3.status === 206 || r3.status === 200) {
      const host = new URL(r3.url).host;
      out.blob = `${r3.status}@${host}`;
      out.verdict = 'OK';
      // 读一点数据确保不是空响应
      const buf = await r3.arrayBuffer();
      out.bytes = buf.byteLength;
    } else {
      out.blob = `HTTP ${r3.status}`;
    }
  } catch (e) {
    out.blob = 'ERR ' + (e.cause?.code || e.name);
  }
  out.ms = Date.now() - t0;
  return out;
}

console.log(`测速目标：library/alpine:3.20（manifest + 首层镜像层各取一次）\n`);
for (const m of MIRRORS) {
  const r = await checkMirror(m);
  const mark = r.verdict === 'OK' ? '✅' : '❌';
  console.log(
    `${mark} ${String(r.mirror).padEnd(30)} ping=${String(r.ping).padEnd(6)} manifest=${String(r.manifest).padEnd(6)} blob=${String(r.blob).padEnd(42)} ${String(r.ms).padStart(5)}ms`
  );
}
console.log(`\n判读：ping/manifest 通但 blob 报 ERR/非 2xx → 这个源"半死"，拉镜像会在下载层失败。`);
