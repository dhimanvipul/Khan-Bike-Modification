const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir1 = path.join(__dirname, '..', '..', 'extracted_images', 'zip1');
const dir2 = path.join(__dirname, '..', '..', 'extracted_images', 'zip2');

function getFiles(dir, zipName) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => /\.(jpe?g|png|webp)$/i.test(f))
    .map(f => {
      const fullPath = path.join(dir, f);
      const stat = fs.statSync(fullPath);
      const buffer = fs.readFileSync(fullPath);
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');
      return {
        zip: zipName,
        filename: f,
        fullPath,
        size: stat.size,
        hash
      };
    });
}

const files1 = getFiles(dir1, 'zip1');
const files2 = getFiles(dir2, 'zip2');
const allFiles = [...files1, ...files2];

console.log(`Zip 1 (9.42.05 PM): ${files1.length} images`);
console.log(`Zip 2 (9.42.08 PM): ${files2.length} images`);
console.log(`Total images: ${allFiles.length}`);

// Detect binary duplicates
const hashGroups = {};
for (const f of allFiles) {
  if (!hashGroups[f.hash]) hashGroups[f.hash] = [];
  hashGroups[f.hash].push(f);
}

const duplicateHashes = Object.keys(hashGroups).filter(h => hashGroups[h].length > 1);
console.log(`Unique image hashes: ${Object.keys(hashGroups).length}`);
console.log(`Duplicate hash groups: ${duplicateHashes.length}`);
let totalDuplicateFiles = 0;
duplicateHashes.forEach(h => {
  totalDuplicateFiles += (hashGroups[h].length - 1);
  console.log(`Duplicate detected (${hashGroups[h].length} files):`, hashGroups[h].map(x => `${x.zip}/${x.filename} (${x.size}b)`).join(' <=> '));
});
console.log(`Total redundant duplicate files by hash: ${totalDuplicateFiles}`);
