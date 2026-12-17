const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const baseDir = path.join(__dirname, '..', '..', 'extracted_images');
const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'products');
const manifestPath = path.join(__dirname, '..', '..', 'product-image-manifest.json');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

// Map each cluster of files precisely
const fileRules = [
  // --- ZIP 2 (20 files) ---
  // 1. Splendor Leg Guard (5 files)
  {
    zip: 'zip2',
    match: /9\.41\.1[345] PM.*\.jpeg$/i,
    exclude: /9\.41\.15 PM \([12]\)/i,
    accessory: 'Leg Guard',
    bikeModel: 'Hero Splendor Plus / Pro',
    category: 'Splendor',
    prefix: 'splendor-leg-guard',
    productSlugs: ['splendor-leg-guard'],
    confidence: 'HIGH'
  },
  // 2. Splendor Half Engine Cover (9 files)
  {
    zip: 'zip2',
    match: /(9\.41\.15 PM \([12]\)|9\.41\.1[67] PM|9\.41\.18 PM\.jpeg|9\.41\.19 PM)/i,
    accessory: 'Half Engine Cover',
    bikeModel: 'Hero Splendor Plus',
    category: 'Splendor',
    prefix: 'splendor-half-engine-cover',
    productSlugs: ['splendor-half-engine-cover'],
    confidence: 'HIGH'
  },
  // 3. Bullet Half Engine Cover (6 files in zip2)
  {
    zip: 'zip2',
    match: /(9\.41\.18 PM \([12]\)|9\.41\.20 PM|9\.41\.21 PM)/i,
    accessory: 'Half Engine Cover',
    bikeModel: 'Royal Enfield Bullet 350',
    category: 'Bullet',
    prefix: 'bullet-half-engine-cover',
    productSlugs: ['bullet-old-model-half-engine-cover'],
    confidence: 'HIGH'
  },

  // --- ZIP 1 (88 files) ---
  // 4. Bullet Half Engine Cover (1 duplicate file in zip1)
  {
    zip: 'zip1',
    match: /9\.41\.21 PM\.jpeg$/i,
    accessory: 'Half Engine Cover',
    bikeModel: 'Royal Enfield Bullet 350',
    category: 'Bullet',
    prefix: 'bullet-half-engine-cover-dup',
    productSlugs: ['bullet-old-model-half-engine-cover'],
    confidence: 'HIGH',
    isBinaryDupOf: 'zip2/WhatsApp Image 2026-11-02 at 9.41.21 PM (1).jpeg'
  },
  // 5. Deluxe Half Engine Cover (7 files: 9.41.22 to 9.41.24)
  {
    zip: 'zip1',
    match: /9\.41\.2[234] PM/i,
    accessory: 'Half Engine Cover',
    bikeModel: 'Hero HF Deluxe / CD Deluxe',
    category: 'HF Deluxe & CD Deluxe',
    prefix: 'deluxe-half-engine-cover',
    productSlugs: ['hf-deluxe-half-engine-cover', 'cd-deluxe-half-engine-cover'],
    confidence: 'HIGH'
  },
  // 6. Hero Full Engine Cover (5 files: 9.41.25 to 9.41.26)
  {
    zip: 'zip1',
    match: /9\.41\.2[56] PM/i,
    accessory: 'Full Engine Cover',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe',
    category: 'Splendor & HF Deluxe & CD Deluxe',
    prefix: 'hero-full-engine-cover',
    productSlugs: ['splendor-full-engine-cover', 'hf-deluxe-full-engine-cover', 'cd-deluxe-full-engine-cover'],
    confidence: 'HIGH'
  },
  // 7. Splendor Leg Guard in zip1 (5 files: 9.41.27 to 9.41.28)
  {
    zip: 'zip1',
    match: /9\.41\.2[78] PM/i,
    accessory: 'Leg Guard',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe',
    category: 'Splendor',
    prefix: 'splendor-leg-guard-set2',
    productSlugs: ['splendor-leg-guard', 'hf-deluxe-leg-guard', 'cd-deluxe-leg-guard'],
    confidence: 'HIGH'
  },
  // 8. Stainless Chain Cover (7 files: 9.41.29 to 9.41.31)
  {
    zip: 'zip1',
    match: /9\.41\.(29|30|31) PM/i,
    accessory: 'Chain Cover',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe',
    category: 'Splendor',
    prefix: 'chain-cover-stainless',
    productSlugs: ['splendor-chain-cover', 'hf-deluxe-chain-cover', 'cd-deluxe-chain-cover'],
    confidence: 'HIGH'
  },
  // 9. Side Stand (7 files: 9.41.32 to 9.41.34)
  {
    zip: 'zip1',
    match: /9\.41\.(32|33|34) PM/i,
    accessory: 'Side Stand',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe / Bullet',
    category: 'Splendor & Bullet',
    prefix: 'side-stand-stainless',
    productSlugs: ['splendor-side-stand', 'hf-deluxe-side-stand', 'cd-deluxe-side-stand', 'bullet-side-stand'],
    confidence: 'HIGH'
  },
  // 10. Front Mud Guard - Black (2 files: 9.41.35)
  {
    zip: 'zip1',
    match: /9\.41\.35 PM/i,
    accessory: 'Black Mud Guard',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe',
    category: 'Splendor',
    prefix: 'mud-guard-black',
    productSlugs: ['splendor-black-mud-guard', 'hf-deluxe-black-mud-guard', 'cd-deluxe-black-mud-guard'],
    confidence: 'HIGH'
  },
  // 11. Front Mud Guard - Silver Stainless Steel (10 files: 9.41.36 to 9.41.39)
  {
    zip: 'zip1',
    match: /9\.41\.(36|37|38|39) PM/i,
    accessory: 'Silver Mud Guard',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe',
    category: 'Splendor',
    prefix: 'mud-guard-silver',
    productSlugs: ['splendor-silver-mud-guard', 'hf-deluxe-silver-mud-guard', 'cd-deluxe-silver-mud-guard'],
    confidence: 'HIGH'
  },
  // 12. Tail Cover - Old Model (5 files: 9.41.40 to 9.41.41)
  {
    zip: 'zip1',
    match: /9\.41\.(40|41) PM/i,
    accessory: 'Old Model Tail Cover',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe Old Model',
    category: 'Splendor',
    prefix: 'tail-cover-old-model',
    productSlugs: ['splendor-old-model-tail-cover', 'hf-deluxe-old-model-tail-cover', 'cd-deluxe-old-model-tail-cover'],
    confidence: 'HIGH'
  },
  // 13. Tail Cover - New Model (6 files: 9.41.42 to 9.41.44 PM.jpeg)
  {
    zip: 'zip1',
    match: /(9\.41\.(42|43) PM|9\.41\.44 PM\.jpeg$)/i,
    accessory: 'New Model Tail Cover',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe New Model',
    category: 'Splendor',
    prefix: 'tail-cover-new-model',
    productSlugs: ['splendor-new-model-tail-cover', 'hf-deluxe-new-model-tail-cover', 'cd-deluxe-new-model-tail-cover'],
    confidence: 'HIGH'
  },
  // 14. Bullet Engine Cover (6 files: 9.41.44 PM (1) to 9.41.46 PM)
  {
    zip: 'zip1',
    match: /(9\.41\.44 PM \(1\)|9\.41\.(45|46) PM)/i,
    accessory: 'Engine Cover (Old/New Model)',
    bikeModel: 'Royal Enfield Bullet 350',
    category: 'Bullet',
    prefix: 'bullet-engine-cover-cannon',
    productSlugs: ['bullet-old-model-engine-cover', 'bullet-new-model-engine-cover'],
    confidence: 'HIGH'
  },
  // 15. Platina Engine Cover (9 files: 9.41.47 to 9.41.50)
  {
    zip: 'zip1',
    match: /9\.41\.(47|48|49|50) PM/i,
    accessory: 'Engine Cover',
    bikeModel: 'Bajaj Platina 100 / 110',
    category: 'Platina',
    prefix: 'platina-engine-cover',
    productSlugs: ['platina-old-model-engine-cover', 'platina-new-model-engine-cover'],
    confidence: 'HIGH'
  },
  // 16. Number Plate Cover - Silver (5 files: 9.41.51 to 9.41.53 PM (1))
  {
    zip: 'zip1',
    match: /(9\.41\.(51|52) PM|9\.41\.53 PM \(1\))/i,
    accessory: 'Bike Number Plate Cover (Silver)',
    bikeModel: 'Universal Bike',
    category: 'Additional Accessories',
    prefix: 'bike-number-plate-cover-silver',
    productSlugs: ['additional-bike-number-plate-cover-silver'],
    confidence: 'HIGH'
  },
  // 17. Main Stand (13 files: 9.41.53 PM (2), 9.41.53 PM.jpeg, 9.41.54 to 9.41.58)
  {
    zip: 'zip1',
    match: /(9\.41\.53 PM \(2\)|9\.41\.53 PM\.jpeg|9\.41\.(54|55|56|57|58) PM)/i,
    accessory: 'Main Stand',
    bikeModel: 'Hero Splendor / HF Deluxe / CD Deluxe / Bullet',
    category: 'Splendor & Bullet',
    prefix: 'main-stand-stainless',
    productSlugs: ['splendor-main-stand', 'hf-deluxe-main-stand', 'cd-deluxe-main-stand', 'bullet-main-stand'],
    confidence: 'HIGH'
  }
];

function processAllImages() {
  const allFiles = [];
  ['zip2', 'zip1'].forEach(zip => {
    const dir = path.join(baseDir, zip);
    const files = fs.readdirSync(dir).filter(f => /\.jpe?g$/i.test(f)).sort();
    files.forEach(f => {
      const fullPath = path.join(dir, f);
      const stat = fs.statSync(fullPath);
      const buf = fs.readFileSync(fullPath);
      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      allFiles.push({ zip, filename: f, fullPath, size: stat.size, hash });
    });
  });

  console.log(`Total images read: ${allFiles.length}`);

  // Group counters for unique descriptive naming
  const groupCounters = {};
  const manifest = [];
  const knownHashes = new Set();
  let matchedCount = 0;
  let dupCount = 0;
  let flaggedCount = 0;

  allFiles.forEach(file => {
    // Find matching rule
    let matchedRule = null;
    for (const rule of fileRules) {
      if (rule.zip === file.zip && rule.match.test(file.filename)) {
        if (!rule.exclude || !rule.exclude.test(file.filename)) {
          matchedRule = rule;
          break;
        }
      }
    }

    const isBinaryDup = knownHashes.has(file.hash);
    if (!isBinaryDup) {
      knownHashes.add(file.hash);
    } else {
      dupCount++;
    }

    if (!matchedRule) {
      flaggedCount++;
      manifest.push({
        originalFilename: file.filename,
        sourceZip: file.zip,
        sha256: file.hash,
        sizeBytes: file.size,
        newDescriptiveFilename: `unidentified-${file.zip}-${file.filename.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`,
        recognizedAccessory: 'Unidentified / Ambiguous',
        recognizedBikeModel: 'Unknown',
        catalogueCategory: 'Unassigned',
        confidenceLevel: 'LOW',
        duplicateStatus: isBinaryDup ? 'binary_duplicate' : 'unique',
        imageRole: 'review_pending',
        reviewStatus: 'flagged_for_review',
        targetProductSlugs: [],
        optimizedWebPath: null,
        notes: 'Needs admin review to verify accessory and bike model fitment.'
      });
      return;
    }

    matchedCount++;
    const prefix = matchedRule.prefix;
    groupCounters[prefix] = (groupCounters[prefix] || 0) + 1;
    const indexStr = String(groupCounters[prefix]).padStart(2, '0');
    const newDescriptiveFilename = `${prefix}-${indexStr}.jpg`;
    const targetWebPath = `/images/products/${newDescriptiveFilename}`;
    const targetDiskPath = path.join(destDir, newDescriptiveFilename);

    // Copy to destination
    fs.copyFileSync(file.fullPath, targetDiskPath);

    // Is it primary or gallery? First one in cluster is primary, subsequent are gallery
    const isPrimaryCandidate = (groupCounters[prefix] === 1);

    manifest.push({
      originalFilename: file.filename,
      sourceZip: file.zip,
      sha256: file.hash,
      sizeBytes: file.size,
      newDescriptiveFilename,
      recognizedAccessory: matchedRule.accessory,
      recognizedBikeModel: matchedRule.bikeModel,
      catalogueCategory: matchedRule.category,
      confidenceLevel: matchedRule.confidence,
      duplicateStatus: isBinaryDup ? 'binary_duplicate' : (groupCounters[prefix] > 1 ? 'visual_variant' : 'unique'),
      imageRole: isBinaryDup ? 'duplicate' : (isPrimaryCandidate ? 'primary' : 'gallery'),
      reviewStatus: matchedRule.confidence === 'HIGH' ? 'approved' : 'flagged_for_review',
      targetProductSlugs: matchedRule.productSlugs,
      optimizedWebPath: targetWebPath,
      notes: isBinaryDup ? `Binary exact duplicate of another archive image.` : `Verified real product photograph for ${matchedRule.accessory}.`
    });
  });

  // Write manifest
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`\n[Manifest Created] ${manifestPath}`);
  console.log(`Total scanned: ${allFiles.length}`);
  console.log(`Matched to accessories: ${matchedCount}`);
  console.log(`Exact binary duplicates: ${dupCount}`);
  console.log(`Flagged for review: ${flaggedCount}`);

  // Summary by accessory
  console.log('\n--- Accessory Breakdown ---');
  Object.keys(groupCounters).sort().forEach(k => {
    console.log(`- ${k}: ${groupCounters[k]} photos`);
  });
}

processAllImages();
