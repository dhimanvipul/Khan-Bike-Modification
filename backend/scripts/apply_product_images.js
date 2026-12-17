require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const Product = require('../models/Product');

const TARGET_DB_NAME = 'khan_bike_modification';

const productImagesMapping = {
  // Bullet
  'bullet-old-model-engine-cover': [
    '/images/products/bullet-engine-cover-cannon-01.jpg',
    '/images/products/bullet-engine-cover-cannon-02.jpg',
    '/images/products/bullet-engine-cover-cannon-03.jpg',
    '/images/products/bullet-engine-cover-cannon-04.jpg',
    '/images/products/bullet-engine-cover-cannon-05.jpg',
    '/images/products/bullet-engine-cover-cannon-06.jpg'
  ],
  'bullet-new-model-engine-cover': [
    '/images/products/bullet-engine-cover-cannon-02.jpg',
    '/images/products/bullet-engine-cover-cannon-01.jpg',
    '/images/products/bullet-engine-cover-cannon-03.jpg',
    '/images/products/bullet-engine-cover-cannon-04.jpg',
    '/images/products/bullet-engine-cover-cannon-05.jpg',
    '/images/products/bullet-engine-cover-cannon-06.jpg'
  ],
  'bullet-old-model-half-engine-cover': [
    '/images/products/bullet-half-engine-cover-01.jpg',
    '/images/products/bullet-half-engine-cover-02.jpg',
    '/images/products/bullet-half-engine-cover-03.jpg',
    '/images/products/bullet-half-engine-cover-04.jpg',
    '/images/products/bullet-half-engine-cover-05.jpg',
    '/images/products/bullet-half-engine-cover-06.jpg'
  ],
  'bullet-new-model-leg-guard': [
    '/images/products/image-unavailable.svg'
  ],
  'bullet-side-stand': [
    '/images/products/side-stand-stainless-01.jpg',
    '/images/products/side-stand-stainless-02.jpg',
    '/images/products/side-stand-stainless-03.jpg',
    '/images/products/side-stand-stainless-04.jpg'
  ],
  'bullet-main-stand': [
    '/images/products/main-stand-stainless-01.jpg',
    '/images/products/main-stand-stainless-02.jpg',
    '/images/products/main-stand-stainless-03.jpg',
    '/images/products/main-stand-stainless-04.jpg',
    '/images/products/main-stand-stainless-05.jpg'
  ],

  // Splendor
  'splendor-half-engine-cover': [
    '/images/products/splendor-half-engine-cover-01.jpg',
    '/images/products/splendor-half-engine-cover-02.jpg',
    '/images/products/splendor-half-engine-cover-03.jpg',
    '/images/products/splendor-half-engine-cover-04.jpg',
    '/images/products/splendor-half-engine-cover-05.jpg',
    '/images/products/splendor-half-engine-cover-06.jpg',
    '/images/products/splendor-half-engine-cover-07.jpg',
    '/images/products/splendor-half-engine-cover-08.jpg',
    '/images/products/splendor-half-engine-cover-09.jpg'
  ],
  'splendor-full-engine-cover': [
    '/images/products/hero-full-engine-cover-01.jpg',
    '/images/products/hero-full-engine-cover-02.jpg',
    '/images/products/hero-full-engine-cover-03.jpg',
    '/images/products/hero-full-engine-cover-04.jpg',
    '/images/products/hero-full-engine-cover-05.jpg'
  ],
  'splendor-leg-guard': [
    '/images/products/splendor-leg-guard-01.jpg',
    '/images/products/splendor-leg-guard-02.jpg',
    '/images/products/splendor-leg-guard-03.jpg',
    '/images/products/splendor-leg-guard-04.jpg',
    '/images/products/splendor-leg-guard-05.jpg',
    '/images/products/splendor-leg-guard-set2-01.jpg',
    '/images/products/splendor-leg-guard-set2-02.jpg'
  ],
  'splendor-new-model-tail-cover': [
    '/images/products/tail-cover-new-model-01.jpg',
    '/images/products/tail-cover-new-model-02.jpg',
    '/images/products/tail-cover-new-model-03.jpg',
    '/images/products/tail-cover-new-model-04.jpg',
    '/images/products/tail-cover-new-model-05.jpg',
    '/images/products/tail-cover-new-model-06.jpg'
  ],
  'splendor-old-model-tail-cover': [
    '/images/products/tail-cover-old-model-01.jpg',
    '/images/products/tail-cover-old-model-02.jpg',
    '/images/products/tail-cover-old-model-03.jpg',
    '/images/products/tail-cover-old-model-04.jpg',
    '/images/products/tail-cover-old-model-05.jpg'
  ],
  'splendor-side-stand': [
    '/images/products/side-stand-stainless-01.jpg',
    '/images/products/side-stand-stainless-02.jpg',
    '/images/products/side-stand-stainless-03.jpg',
    '/images/products/side-stand-stainless-04.jpg',
    '/images/products/side-stand-stainless-05.jpg'
  ],
  'splendor-main-stand': [
    '/images/products/main-stand-stainless-01.jpg',
    '/images/products/main-stand-stainless-02.jpg',
    '/images/products/main-stand-stainless-03.jpg',
    '/images/products/main-stand-stainless-04.jpg',
    '/images/products/main-stand-stainless-05.jpg'
  ],
  'splendor-silver-mud-guard': [
    '/images/products/mud-guard-silver-01.jpg',
    '/images/products/mud-guard-silver-02.jpg',
    '/images/products/mud-guard-silver-03.jpg',
    '/images/products/mud-guard-silver-04.jpg',
    '/images/products/mud-guard-silver-05.jpg',
    '/images/products/mud-guard-silver-06.jpg',
    '/images/products/mud-guard-silver-07.jpg',
    '/images/products/mud-guard-silver-08.jpg'
  ],
  'splendor-black-mud-guard': [
    '/images/products/mud-guard-black-01.jpg',
    '/images/products/mud-guard-black-02.jpg'
  ],
  'splendor-chain-cover': [
    '/images/products/chain-cover-stainless-01.jpg',
    '/images/products/chain-cover-stainless-02.jpg',
    '/images/products/chain-cover-stainless-03.jpg',
    '/images/products/chain-cover-stainless-04.jpg',
    '/images/products/chain-cover-stainless-05.jpg'
  ],

  // HF Deluxe
  'hf-deluxe-half-engine-cover': [
    '/images/products/deluxe-half-engine-cover-01.jpg',
    '/images/products/deluxe-half-engine-cover-02.jpg',
    '/images/products/deluxe-half-engine-cover-03.jpg',
    '/images/products/deluxe-half-engine-cover-04.jpg',
    '/images/products/deluxe-half-engine-cover-05.jpg',
    '/images/products/deluxe-half-engine-cover-06.jpg',
    '/images/products/deluxe-half-engine-cover-07.jpg'
  ],
  'hf-deluxe-full-engine-cover': [
    '/images/products/hero-full-engine-cover-01.jpg',
    '/images/products/hero-full-engine-cover-02.jpg',
    '/images/products/hero-full-engine-cover-03.jpg',
    '/images/products/hero-full-engine-cover-04.jpg',
    '/images/products/hero-full-engine-cover-05.jpg'
  ],
  'hf-deluxe-leg-guard': [
    '/images/products/splendor-leg-guard-set2-01.jpg',
    '/images/products/splendor-leg-guard-set2-02.jpg',
    '/images/products/splendor-leg-guard-set2-03.jpg',
    '/images/products/splendor-leg-guard-set2-04.jpg',
    '/images/products/splendor-leg-guard-set2-05.jpg'
  ],
  'hf-deluxe-new-model-tail-cover': [
    '/images/products/tail-cover-new-model-01.jpg',
    '/images/products/tail-cover-new-model-02.jpg',
    '/images/products/tail-cover-new-model-03.jpg',
    '/images/products/tail-cover-new-model-04.jpg'
  ],
  'hf-deluxe-old-model-tail-cover': [
    '/images/products/tail-cover-old-model-01.jpg',
    '/images/products/tail-cover-old-model-02.jpg',
    '/images/products/tail-cover-old-model-03.jpg',
    '/images/products/tail-cover-old-model-04.jpg'
  ],
  'hf-deluxe-side-stand': [
    '/images/products/side-stand-stainless-01.jpg',
    '/images/products/side-stand-stainless-02.jpg',
    '/images/products/side-stand-stainless-03.jpg'
  ],
  'hf-deluxe-main-stand': [
    '/images/products/main-stand-stainless-01.jpg',
    '/images/products/main-stand-stainless-02.jpg',
    '/images/products/main-stand-stainless-03.jpg',
    '/images/products/main-stand-stainless-04.jpg'
  ],
  'hf-deluxe-silver-mud-guard': [
    '/images/products/mud-guard-silver-01.jpg',
    '/images/products/mud-guard-silver-02.jpg',
    '/images/products/mud-guard-silver-03.jpg'
  ],
  'hf-deluxe-black-mud-guard': [
    '/images/products/mud-guard-black-01.jpg',
    '/images/products/mud-guard-black-02.jpg'
  ],
  'hf-deluxe-chain-cover': [
    '/images/products/chain-cover-stainless-01.jpg',
    '/images/products/chain-cover-stainless-02.jpg',
    '/images/products/chain-cover-stainless-03.jpg'
  ],

  // CD Deluxe
  'cd-deluxe-half-engine-cover': [
    '/images/products/deluxe-half-engine-cover-02.jpg',
    '/images/products/deluxe-half-engine-cover-01.jpg',
    '/images/products/deluxe-half-engine-cover-03.jpg',
    '/images/products/deluxe-half-engine-cover-04.jpg',
    '/images/products/deluxe-half-engine-cover-05.jpg'
  ],
  'cd-deluxe-full-engine-cover': [
    '/images/products/hero-full-engine-cover-02.jpg',
    '/images/products/hero-full-engine-cover-01.jpg',
    '/images/products/hero-full-engine-cover-03.jpg'
  ],
  'cd-deluxe-leg-guard': [
    '/images/products/splendor-leg-guard-set2-02.jpg',
    '/images/products/splendor-leg-guard-set2-01.jpg',
    '/images/products/splendor-leg-guard-set2-03.jpg'
  ],
  'cd-deluxe-new-model-tail-cover': [
    '/images/products/tail-cover-new-model-02.jpg',
    '/images/products/tail-cover-new-model-01.jpg',
    '/images/products/tail-cover-new-model-03.jpg'
  ],
  'cd-deluxe-old-model-tail-cover': [
    '/images/products/tail-cover-old-model-02.jpg',
    '/images/products/tail-cover-old-model-01.jpg',
    '/images/products/tail-cover-old-model-03.jpg'
  ],
  'cd-deluxe-side-stand': [
    '/images/products/side-stand-stainless-02.jpg',
    '/images/products/side-stand-stainless-01.jpg',
    '/images/products/side-stand-stainless-03.jpg'
  ],
  'cd-deluxe-main-stand': [
    '/images/products/main-stand-stainless-02.jpg',
    '/images/products/main-stand-stainless-01.jpg',
    '/images/products/main-stand-stainless-03.jpg'
  ],
  'cd-deluxe-silver-mud-guard': [
    '/images/products/mud-guard-silver-02.jpg',
    '/images/products/mud-guard-silver-01.jpg',
    '/images/products/mud-guard-silver-03.jpg'
  ],
  'cd-deluxe-black-mud-guard': [
    '/images/products/mud-guard-black-02.jpg',
    '/images/products/mud-guard-black-01.jpg'
  ],
  'cd-deluxe-chain-cover': [
    '/images/products/chain-cover-stainless-02.jpg',
    '/images/products/chain-cover-stainless-01.jpg',
    '/images/products/chain-cover-stainless-03.jpg'
  ],

  // Platina
  'platina-old-model-engine-cover': [
    '/images/products/platina-engine-cover-01.jpg',
    '/images/products/platina-engine-cover-02.jpg',
    '/images/products/platina-engine-cover-03.jpg',
    '/images/products/platina-engine-cover-04.jpg',
    '/images/products/platina-engine-cover-05.jpg'
  ],
  'platina-new-model-engine-cover': [
    '/images/products/platina-engine-cover-06.jpg',
    '/images/products/platina-engine-cover-07.jpg',
    '/images/products/platina-engine-cover-08.jpg',
    '/images/products/platina-engine-cover-09.jpg'
  ],

  // Pulsar (Awaiting Photoshoot)
  'pulsar-old-model-engine-cover': [
    '/images/products/image-unavailable.svg'
  ],
  'pulsar-new-model-bs6-engine-cover': [
    '/images/products/image-unavailable.svg'
  ],

  // Additional Accessories
  'additional-bike-number-plate-cover-silver': [
    '/images/products/bike-number-plate-cover-silver-01.jpg',
    '/images/products/bike-number-plate-cover-silver-02.jpg',
    '/images/products/bike-number-plate-cover-silver-03.jpg',
    '/images/products/bike-number-plate-cover-silver-04.jpg',
    '/images/products/bike-number-plate-cover-silver-05.jpg'
  ],
  'additional-bike-number-plate-cover-black': [
    '/images/products/image-unavailable.svg'
  ],
  'additional-car-number-plate-cover-silver': [
    '/images/products/image-unavailable.svg'
  ],
  'additional-car-number-plate-cover-black': [
    '/images/products/image-unavailable.svg'
  ],
  'additional-ladies-footrest': [
    '/images/products/image-unavailable.svg'
  ],
  'additional-v-type-footrest': [
    '/images/products/image-unavailable.svg'
  ]
};

async function applyImages() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/khan_bike_modification';
  console.log(`[Image Migration] Connecting to: ${uri}`);
  const conn = await mongoose.connect(uri, { dbName: TARGET_DB_NAME });

  let updatedCount = 0;
  let realImageCount = 0;
  let awaitingCount = 0;

  for (const [slug, images] of Object.entries(productImagesMapping)) {
    const isReal = images[0] !== '/images/products/image-unavailable.svg';
    const imageReviewStatus = isReal ? 'verified_real' : 'awaiting_photo';

    const result = await Product.updateOne(
      { slug },
      {
        $set: {
          images,
          imageReviewStatus
        }
      }
    );

    if (result.matchedCount > 0) {
      updatedCount++;
      if (isReal) realImageCount++;
      else awaitingCount++;
      console.log(`[OK] Updated product '${slug}': ${images.length} images (${imageReviewStatus})`);
    } else {
      console.warn(`[WARN] Product with slug '${slug}' not found in database!`);
    }
  }

  console.log(`\n=== Migration Complete ===`);
  console.log(`Total products matched & updated: ${updatedCount}`);
  console.log(`Products with real studio photos: ${realImageCount}`);
  console.log(`Products awaiting photo (flagged for review): ${awaitingCount}`);

  await mongoose.disconnect();
}

applyImages().catch(err => {
  console.error('[FATAL]', err);
  process.exit(1);
});
