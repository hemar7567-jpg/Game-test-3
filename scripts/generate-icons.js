#!/usr/bin/env node
/**
 * generate-icons.js — рендерит иконки PWA из SVG.
 *
 * Использование:
 *   1) npm i -D sharp
 *   2) node scripts/generate-icons.js
 *
 * Скрипт берёт icons/icon.svg и создаёт:
 *   - icons/icon-192.png
 *   - icons/icon-512.png
 *   - icons/icon-maskable-512.png  (с safe-zone 80% от размера)
 *   - icons/apple-touch-icon.png   (180x180)
 *   - icons/favicon-32.png, favicon-16.png
 *   - icons/favicon.ico  (упрощённо — PNG, переименованный в .ico)
 *   - icons/og-image.png (1200x630 для соцсетей)
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const iconsDir = path.join(root, 'icons');
const svgPath = path.join(iconsDir, 'icon.svg');
const ogPath = path.join(iconsDir, 'og-image.svg');

if (!fs.existsSync(svgPath)) {
  console.error('Не найден', svgPath);
  process.exit(1);
}

const svgBuf = fs.readFileSync(svgPath);
const ogBuf = fs.existsSync(ogPath) ? fs.readFileSync(ogPath) : null;

async function render(buf, w, h, out) {
  await sharp(buf, { density: 384 })
    .resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log('✓', path.relative(root, out));
}

async function renderMaskable(buf, size, out) {
  // Maskable icon: контент должен помещаться в круг безопасной зоны ~80%.
  // Рисуем SVG в 80% от итогового размера на тёмном фоне.
  const inner = Math.round(size * 0.8);
  const pad = Math.round((size - inner) / 2);
  const innerPng = await sharp(buf, { density: 384 })
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 13, g: 27, b: 42, alpha: 1 }, // #0d1b2a
    },
  })
    .composite([{ input: innerPng, top: pad, left: pad }])
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log('✓', path.relative(root, out));
}

(async () => {
  await render(svgBuf, 192, 192, path.join(iconsDir, 'icon-192.png'));
  await render(svgBuf, 512, 512, path.join(iconsDir, 'icon-512.png'));
  await renderMaskable(svgBuf, 512, path.join(iconsDir, 'icon-maskable-512.png'));
  await render(svgBuf, 180, 180, path.join(iconsDir, 'apple-touch-icon.png'));
  await render(svgBuf, 32, 32, path.join(iconsDir, 'favicon-32.png'));
  await render(svgBuf, 16, 16, path.join(iconsDir, 'favicon-16.png'));
  // Простой .ico на основе 32x32 PNG (большинство браузеров такое жуют).
  fs.copyFileSync(path.join(iconsDir, 'favicon-32.png'), path.join(iconsDir, 'favicon.ico'));
  console.log('✓', 'icons/favicon.ico (copy of 32x32 PNG)');

  if (ogBuf) {
    await render(ogBuf, 1200, 630, path.join(iconsDir, 'og-image.png'));
  }
  console.log('\nГотово. Иконки сгенерированы в', iconsDir);
})();
