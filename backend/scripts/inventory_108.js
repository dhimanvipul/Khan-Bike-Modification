const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const baseDir = path.join(__dirname, '..', '..', 'extracted_images');

function getFiles(zip) {
  const dir = path.join(baseDir, zip);
  return fs.readdirSync(dir)
    .filter(f => /\.jpe?g$/i.test(f))
    .sort()
    .map(f => {
      const fullPath = path.join(dir, f);
      const stat = fs.statSync(fullPath);
      const buf = fs.readFileSync(fullPath);
      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      return { zip, filename: f, fullPath, size: stat.size, hash };
    });
}

const zip2Files = getFiles('zip2');
const zip1Files = getFiles('zip1');

console.log('=== ZIP 2 (20 FILES) ===');
zip2Files.forEach((f, i) => console.log(`${i+1}. [${f.zip}] ${f.filename} (${f.size}b, ${f.hash.slice(0,8)})`));

console.log('\n=== ZIP 1 (88 FILES) ===');
zip1Files.forEach((f, i) => console.log(`${i+1}. [${f.zip}] ${f.filename} (${f.size}b, ${f.hash.slice(0,8)})`));
