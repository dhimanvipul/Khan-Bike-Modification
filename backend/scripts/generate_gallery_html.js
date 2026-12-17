const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const baseDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'extracted_images');
const zip1Dir = path.join(baseDir, 'zip1');
const zip2Dir = path.join(baseDir, 'zip2');

function getImages(dir, zipName) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => /\.(jpe?g|png|webp)$/i.test(f))
    .map(f => {
      const fullPath = path.join(dir, f);
      const stat = fs.statSync(fullPath);
      const buf = fs.readFileSync(fullPath);
      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      return {
        zip: zipName,
        filename: f,
        webPath: `/extracted_images/${zipName}/${encodeURIComponent(f)}`,
        size: stat.size,
        hash
      };
    });
}

const list1 = getImages(zip1Dir, 'zip1');
const list2 = getImages(zip2Dir, 'zip2');
const allImages = [...list2, ...list1]; // 20 from zip2 + 88 from zip1 = 108 images

let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KBM 108 Images Visual Inspection Gallery</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 24px; }
    h1 { margin: 0 0 8px 0; font-size: 24px; color: #f97316; }
    p { color: #94a3b8; margin: 0 0 24px 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    .card { background: #1e293b; border-radius: 8px; overflow: hidden; border: 1px solid #334155; display: flex; flex-direction: column; }
    .img-wrap { height: 260px; background: #000; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .img-wrap img { width: 100%; height: 100%; object-fit: contain; }
    .info { padding: 12px; font-size: 12px; flex: 1; }
    .idx { font-weight: bold; color: #38bdf8; font-size: 14px; margin-bottom: 4px; }
    .fn { color: #cbd5e1; word-break: break-all; margin-bottom: 4px; font-family: monospace; }
    .meta { color: #64748b; font-size: 11px; }
    .tag { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; margin-top: 6px; }
    .tag-zip1 { background: #0284c7; color: #fff; }
    .tag-zip2 { background: #16a34a; color: #fff; }
  </style>
</head>
<body>
  <h1>Khan Bike Modification — 108 Real Product Images Inspector</h1>
  <p>Visual gallery of all extracted WhatsApp images across both ZIP files. Total: ${allImages.length} images.</p>
  <div class="grid">
`;

allImages.forEach((img, i) => {
  html += `
    <div class="card" id="img-${i + 1}">
      <div class="img-wrap">
        <a href="${img.webPath}" target="_blank">
          <img src="${img.webPath}" alt="Image ${i + 1}" loading="lazy" />
        </a>
      </div>
      <div class="info">
        <div class="idx">#${i + 1} (${img.zip.toUpperCase()})</div>
        <div class="fn">${img.filename}</div>
        <div class="meta">${(img.size / 1024).toFixed(1)} KB • Hash: ${img.hash.slice(0, 10)}...</div>
        <span class="tag ${img.zip === 'zip1' ? 'tag-zip1' : 'tag-zip2'}">${img.zip.toUpperCase()}</span>
      </div>
    </div>
  `;
});

html += `
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, '..', '..', 'frontend', 'public', 'inspect_gallery.html'), html);
console.log('Successfully generated frontend/public/inspect_gallery.html with ' + allImages.length + ' images');
