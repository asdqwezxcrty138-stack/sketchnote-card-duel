// Bundles the modular ES source files + CSS into a single self-contained play.html
// so testers can double-click play.html directly in any browser without a server!
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const ORDER = [
  'src/data/cards.js',
  'src/engine/state.js',
  'src/engine/finance.js',
  'src/engine/resolver.js',
  'src/engine/game.js',
  'src/ai/bot.js',
  'src/audio/foley.js',
  'src/net/sanitize.js',
  'src/net/firebase-config.js',
  'src/net/firebase-room.js',
  'src/net/client.js',
  'src/ui/icons.js',
  'src/ui/app.js',
];

function stripImportsExports(code) {
  // Remove single-line and multi-line import statements
  let out = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  // Strip leading `export ` keywords
  out = out.replace(/^\s*export\s+(?=(const|let|var|function|class)\s)/gm, '');
  return out;
}

const css = fs.readFileSync(path.join(ROOT, 'src/ui/styles.css'), 'utf8');
const bundledJs = ORDER.map((rel) => {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  return `// ===== ${rel} =====\n${stripImportsExports(src)}`;
}).join('\n\n');

// Also write atomic browser bundle dist/app.bundle.js so GitHub Pages never has sub-module cache skew!
const distDir = path.join(ROOT, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const bundlePath = path.join(distDir, 'app.bundle.js');
fs.writeFileSync(bundlePath, `(() => {\n${bundledJs}\n})();\n`, 'utf8');
console.log(`Built atomic browser bundle: ${bundlePath} (${(Buffer.byteLength(bundledJs) / 1024).toFixed(1)} KB)`);

const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>心理博弈卡牌對戰｜視覺筆記測試版</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&family=Patrick+Hand&display=swap" rel="stylesheet" />
  <style>
${css}
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true">
    <defs>
      <filter id="ink-wobble" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
  <div id="app"></div>
  <script>
(() => {
${bundledJs}
})();
  </script>
</body>
</html>
`;

const outPath = path.join(ROOT, 'play.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built standalone playable file: ${outPath} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
