#!/usr/bin/env node
/* Package the Vite build as a Xiaohongshu 小工具 offline zip.
 *
 *   npm run minitool          (app/)  ->  app/dist-minitool/ + tone-canvas-minitool.zip
 *
 * Container rules this handles (see .claude/skills/minitool-zip-builder):
 *   - index.html at the zip root, classic external script (no type="module")
 *   - a static, readable first paint before the bundle executes
 *   - relative paths only, no external resources, no inline <script>
 */
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'app', 'dist-minitool');
const zip = join(root, 'tone-canvas-minitool.zip');

const assets = readdirSync(join(dist, 'assets'));
const js = assets.filter((f) => f.endsWith('.js'));
const css = assets.filter((f) => f.endsWith('.css'));
if (js.length !== 1) throw new Error(`expected exactly one bundle, got ${js.join(', ')}`);

// Drop anything the container rejects or does not need.
for (const f of assets) {
  if (f.endsWith('.js') || f.endsWith('.css')) continue;
  rmSync(join(dist, 'assets', f), { recursive: true });
  console.log('removed  assets/' + f);
}
for (const f of readdirSync(dist)) {
  if (f === 'assets' || f === 'index.html') continue;
  rmSync(join(dist, f), { recursive: true, force: true });
  console.log('removed  ' + f);
}

writeFileSync(
  join(dist, 'index.html'),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<title>声调画布</title>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;overflow:hidden;background:#f6f1e7}
body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;color:#15130f}
html{touch-action:manipulation}
#tc-boot{position:fixed;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px}
#tc-boot h1{font-size:24px;font-weight:800;letter-spacing:-0.2px}
#tc-boot p{margin-top:10px;font-size:14px;line-height:1.6;color:#706a5b;max-width:17em}
#tc-boot span{margin-top:18px;font-size:12.5px;color:#aaa293}
</style>
${css.map((f) => `<link rel="stylesheet" href="./assets/${f}" />`).join('\n')}
</head>
<body>
<div id="root"><div id="tc-boot"><h1>声调画布</h1><p>输入中文，每个汉字变成一段声调线，连成一条连续的声调波。</p><span role="status">正在准备画布…若长时间无响应，请退出后重新打开。</span></div></div>
<script defer src="./assets/${js[0]}"></script>
</body>
</html>
`
);

rmSync(zip, { force: true });
execFileSync('zip', ['-r', '-q', zip, '.', '-x', '*.DS_Store'], { cwd: dist });
const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log(`\nindex.html  ->  ${js[0]}${css.length ? ' + ' + css.join(', ') : ''}`);
for (const f of ['assets/' + js[0], ...css.map((f) => 'assets/' + f)]) {
  console.log(`  ${f.padEnd(24)} ${kb(readFileSync(join(dist, f)).length)}`);
}
console.log(`\nzip: ${zip} (${kb(readFileSync(zip).length)})`);
