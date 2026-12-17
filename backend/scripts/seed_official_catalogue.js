require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Service = require('../models/Service');
const SiteContent = require('../models/SiteContent');

const TARGET_DB_NAME = 'khan_bike_modification';

async function seedOfficialCatalogue() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/khan_bike_modification';
  console.log(`[Official Seed] Connecting to: ${uri}`);

  const conn = await mongoose.connect(uri, {
    dbName: TARGET_DB_NAME,
    autoIndex: true
  });

  if (conn.connection.name !== TARGET_DB_NAME) {
    console.error(`[ERROR] Connection is to '${conn.connection.name}', not '${TARGET_DB_NAME}'! Aborting.`);
    process.exit(1);
  }

  console.log(`[Official Seed] Verified dedicated database: '${TARGET_DB_NAME}'`);

  // 1. Setup Official Categories (Strictly the 6 bikes + Additional Accessories)
  const officialCategories = [
    {
      name: 'Bullet',
      slug: 'bullet',
      description: 'Royal Enfield Bullet 350, Standard, and Electra heavy-duty 304-grade stainless steel accessories.',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
      isActive: true
    },
    {
      name: 'Splendor',
      slug: 'splendor',
      description: 'Hero Splendor Plus, Pro, and Super Splendor precision stainless steel guards and covers.',
      image: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=600&q=80',
      isActive: true
    },
    {
      name: 'HF Deluxe',
      slug: 'hf-deluxe',
      description: 'Hero HF Deluxe and HF 100 dedicated engine protection, mud guards, and fitting accessories.',
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
      isActive: true
    },
    {
      name: 'CD Deluxe',
      slug: 'cd-deluxe',
      description: 'Hero CD Deluxe and CD Dawn heavy-duty crash guards, stands, and engine protection.',
      image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80',
      isActive: true
    },
    {
      name: 'Platina',
      slug: 'platina',
      description: 'Bajaj Platina 100 and Platina 110 engine guards and underbelly chassis protection.',
      image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=600&q=80',
      isActive: true
    },
    {
      name: 'Pulsar',
      slug: 'pulsar',
      description: 'Bajaj Pulsar 125, 150, 180, and BS6 model engine covers and styling components.',
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
      isActive: true
    },
    {
      name: 'Additional Accessories',
      slug: 'additional-accessories',
      description: 'Universal accessories, number plate covers for bikes and cars, and ergonomic footrests.',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
      isActive: true
    }
  ];

  const categoryMap = {};
  for (const cat of officialCategories) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    categoryMap[cat.slug] = doc;
    console.log(`[Category] Synced official category: ${cat.name} (${cat.slug})`);
  }

  // Deactivate any categories not in the official list
  const officialSlugs = officialCategories.map(c => c.slug);
  await Category.updateMany(
    { slug: { $nin: officialSlugs } },
    { $set: { isActive: false } }
  );

  // 2. High-quality image references for stainless steel motorcycle parts
  const imgEngineCover = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80';
  const imgLegGuard = 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80';
  const imgStand = 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80';
  const imgMudGuardSilver = 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=800&q=80';
  const imgMudGuardBlack = 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80';
  const imgTailCover = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80';
  const imgChainCover = 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80';
  const imgNumberPlateCover = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80';
  const imgFootrest = 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80';

  // 3. Official 46 Products
  const officialProducts = [
    // A. BULLET ACCESSORIES (6 products)
    {
      name: 'Old Model Engine Cover',
      slug: 'bullet-old-model-engine-cover',
      bikeCategory: 'Bullet',
      category: categoryMap['bullet']._id,
      categoryName: 'Bullet',
      description: 'Heavy-duty 304-grade stainless steel engine cover designed for Royal Enfield Bullet old models. Provides superior engine protection and a classic mirror polish look with a lifetime rusting guarantee.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Royal Enfield Bullet (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' },
        { key: 'Finish', value: 'Mirror Polish Chrome' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350 Old Model', 'Standard 350', 'Electra'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null, // Admin configurable
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 15,
      isFeatured: true
    },
    {
      name: 'New Model Engine Cover',
      slug: 'bullet-new-model-engine-cover',
      bikeCategory: 'Bullet',
      category: categoryMap['bullet']._id,
      categoryName: 'Bullet',
      description: 'Custom-engineered 304-grade stainless steel engine cover for Royal Enfield Bullet modern UCE and J-series chassis. Engineered for high heat tolerance and corrosion resistance.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Royal Enfield Bullet (New Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' },
        { key: 'Finish', value: 'Mirror Polish Stainless Steel' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350 New Model', 'Classic 350 Reborn'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: true
    },
    {
      name: 'Old Model Half Engine Cover',
      slug: 'bullet-old-model-half-engine-cover',
      bikeCategory: 'Bullet',
      category: categoryMap['bullet']._id,
      categoryName: 'Bullet',
      description: 'Streamlined 304-grade stainless steel half engine guard plate for Bullet old model engines. Offers essential casing defense while leaving cooling fins unobstructed.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Royal Enfield Bullet (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350 Old Model', 'Standard 350'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 10,
      isFeatured: false
    },
    {
      name: 'New Model Leg Guard',
      slug: 'bullet-new-model-leg-guard',
      bikeCategory: 'Bullet',
      category: categoryMap['bullet']._id,
      categoryName: 'Bullet',
      description: 'Heavy tubular 304-grade stainless steel leg crash guard for new model Royal Enfield Bullet. Engineered with thick-gauge steel tubing to protect the rider legs and bike frame.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Tube Diameter', value: 'Heavy Duty 32mm' },
        { key: 'Compatibility', value: 'Royal Enfield Bullet (New Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgLegGuard],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350 New Model', 'Classic 350'],
      withoutFittingPrice: 2800,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 18,
      isFeatured: true
    },
    {
      name: 'Side Stand',
      slug: 'bullet-side-stand',
      bikeCategory: 'Bullet',
      category: categoryMap['bullet']._id,
      categoryName: 'Bullet',
      description: 'Reinforced 304-grade stainless steel side stand engineered specifically to bear the heavy curb weight of Royal Enfield Bullet motorcycles without bending or rusting.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Royal Enfield Bullet (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350', 'Electra', 'Standard'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 25,
      isFeatured: false
    },
    {
      name: 'Main Stand',
      slug: 'bullet-main-stand',
      bikeCategory: 'Bullet',
      category: categoryMap['bullet']._id,
      categoryName: 'Bullet',
      description: 'Ultra-tough 304-grade stainless steel center main stand for Royal Enfield Bullet. Perfect lever ratio for effortless bike lifting and rock-solid parked stability.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Royal Enfield Bullet (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350', 'Electra', 'Standard'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 14,
      isFeatured: false
    },

    // B. SPLENDOR ACCESSORIES (10 products)
    {
      name: 'Half Engine Cover',
      slug: 'splendor-half-engine-cover',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Compact 304-grade stainless steel half engine guard for Hero Splendor. Shields engine casing from road debris and rocks while maintaining optimal cooling airflow.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor Plus / Pro' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro', 'Super Splendor'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 20,
      isFeatured: true
    },
    {
      name: 'Full Engine Cover',
      slug: 'splendor-full-engine-cover',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Full-coverage 304-grade stainless steel engine armor plate for Hero Splendor. Complete underbelly and side crankcase protection with high-polish stainless finish.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro', 'Super Splendor'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 15,
      isFeatured: true
    },
    {
      name: 'Leg Guard',
      slug: 'splendor-leg-guard',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Heavy tubular 304-grade stainless steel crash guard for Hero Splendor. Rigid chassis mount design protects rider and motorcycle in case of tip-overs.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgLegGuard],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro', 'Super Splendor'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 20,
      isFeatured: true
    },
    {
      name: 'New Model Tail Cover',
      slug: 'splendor-new-model-tail-cover',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Precision-stamped 304-grade stainless steel tail cowl cover for modern Hero Splendor models. Adds a premium metallic look to the rear fender styling.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (New Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgTailCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus BS6', 'Splendor New Model'],
      withoutFittingPrice: 1300,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: false
    },
    {
      name: 'Old Model Tail Cover',
      slug: 'splendor-old-model-tail-cover',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Classic 304-grade stainless steel rear tail cover tailored for vintage/older Hero Splendor generations. Perfect fitment onto original factory mounting tabs.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgTailCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus Old Model', 'Splendor Pro Old Model'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 10,
      isFeatured: false
    },
    {
      name: 'Side Stand',
      slug: 'splendor-side-stand',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Durable 304-grade stainless steel side stand for Hero Splendor. Reinforced pivot joint and rust-proof finish.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 25,
      isFeatured: false
    },
    {
      name: 'Main Stand',
      slug: 'splendor-main-stand',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Heavy-gauge 304-grade stainless steel dual-foot main center stand for Hero Splendor. Built to withstand daily use with zero corrosion.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 15,
      isFeatured: false
    },
    {
      name: 'Silver Mud Guard',
      slug: 'splendor-silver-mud-guard',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Premium 304-grade stainless steel front mud guard in polished silver finish for Hero Splendor. Superior splash shielding and rust resistance.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Color / Finish', value: 'Silver / Mirror Polish' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgMudGuardSilver],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 14,
      isFeatured: false
    },
    {
      name: 'Black Mud Guard',
      slug: 'splendor-black-mud-guard',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Sleek matte/gloss black finish front mud guard for Hero Splendor. Tough corrosion-resistant coating for an aggressive dark custom look.',
      specifications: [
        { key: 'Finish', value: 'Gloss / Matte Black Powder Coated' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' }
      ],
      images: [imgMudGuardBlack],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: true,
      stock: 16,
      isFeatured: false
    },
    {
      name: 'Chain Cover',
      slug: 'splendor-chain-cover',
      bikeCategory: 'Splendor',
      category: categoryMap['splendor']._id,
      categoryName: 'Splendor',
      description: 'Full enclosure 304-grade stainless steel chain guard case for Hero Splendor. Keeps chain drive clean from road dirt, water, and mud while adding a mirror finish shine.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero Splendor (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgChainCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['Splendor Plus', 'Splendor Pro'],
      withoutFittingPrice: 700,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 22,
      isFeatured: false
    },

    // C. HF DELUXE ACCESSORIES (10 products - SEPARATE CATEGORY)
    {
      name: 'Half Engine Cover',
      slug: 'hf-deluxe-half-engine-cover',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: '304-grade stainless steel half engine guard plate engineered for Hero HF Deluxe. Protects engine block against impact while facilitating engine airflow.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe / HF 100' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe', 'HF 100'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 15,
      isFeatured: true
    },
    {
      name: 'Full Engine Cover',
      slug: 'hf-deluxe-full-engine-cover',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Full-wrap 304-grade stainless steel engine armor for Hero HF Deluxe. Maximum crankcase defense with gleaming mirror chrome finish.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe', 'HF 100'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: true
    },
    {
      name: 'Leg Guard',
      slug: 'hf-deluxe-leg-guard',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Heavy tubular 304-grade stainless steel crash leg protector for Hero HF Deluxe. Solid frame mounting prevents damage during falls.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgLegGuard],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe', 'HF 100'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 18,
      isFeatured: true
    },
    {
      name: 'New Model Tail Cover',
      slug: 'hf-deluxe-new-model-tail-cover',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: '304-grade stainless steel rear tail cover for newer Hero HF Deluxe models. Stylish rear contour protection.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe (New Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgTailCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe BS6 / New Model'],
      withoutFittingPrice: 1300,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 10,
      isFeatured: false
    },
    {
      name: 'Old Model Tail Cover',
      slug: 'hf-deluxe-old-model-tail-cover',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Stainless steel rear tail cover designed for earlier generation Hero HF Deluxe bikes.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgTailCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe Old Model'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 8,
      isFeatured: false
    },
    {
      name: 'Side Stand',
      slug: 'hf-deluxe-side-stand',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Solid 304-grade stainless steel side stand for Hero HF Deluxe. Won’t bend, snap, or rust.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe', 'HF 100'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 20,
      isFeatured: false
    },
    {
      name: 'Main Stand',
      slug: 'hf-deluxe-main-stand',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Heavy duty 304-grade stainless steel center main stand for Hero HF Deluxe. Engineered for effortless parking stability.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe (All Models)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe', 'HF 100'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 14,
      isFeatured: false
    },
    {
      name: 'Silver Mud Guard',
      slug: 'hf-deluxe-silver-mud-guard',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Polished 304-grade stainless steel front mud guard in mirror silver finish for Hero HF Deluxe.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Color / Finish', value: 'Silver / Mirror Polish' },
        { key: 'Compatibility', value: 'Hero HF Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgMudGuardSilver],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: false
    },
    {
      name: 'Black Mud Guard',
      slug: 'hf-deluxe-black-mud-guard',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: 'Black front mud guard for Hero HF Deluxe with durable weather-resistant coating.',
      specifications: [
        { key: 'Finish', value: 'Black Coated' },
        { key: 'Compatibility', value: 'Hero HF Deluxe' }
      ],
      images: [imgMudGuardBlack],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: true,
      stock: 15,
      isFeatured: false
    },
    {
      name: 'Chain Cover',
      slug: 'hf-deluxe-chain-cover',
      bikeCategory: 'HF Deluxe',
      category: categoryMap['hf-deluxe']._id,
      categoryName: 'HF Deluxe',
      description: '304-grade stainless steel chain guard case for Hero HF Deluxe. Protects chain from grit, dust, and water.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero HF Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgChainCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['HF Deluxe'],
      withoutFittingPrice: 700,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 18,
      isFeatured: false
    },

    // D. CD DELUXE ACCESSORIES (10 products - SEPARATE CATEGORY)
    {
      name: 'Half Engine Cover',
      slug: 'cd-deluxe-half-engine-cover',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: '304-grade stainless steel half engine guard for Hero CD Deluxe. Provides solid protection with high corrosion resistance.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe / CD Dawn' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe', 'CD Dawn'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 15,
      isFeatured: true
    },
    {
      name: 'Full Engine Cover',
      slug: 'cd-deluxe-full-engine-cover',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: 'Complete 304-grade stainless steel engine shield for Hero CD Deluxe. Shields both engine cases with lifetime rusting protection.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe', 'CD Dawn'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: true
    },
    {
      name: 'Leg Guard',
      slug: 'cd-deluxe-leg-guard',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: 'Heavy tubular 304-grade stainless steel crash guard for Hero CD Deluxe. Sturdy chassis protection for daily commuting.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgLegGuard],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 18,
      isFeatured: true
    },
    {
      name: 'New Model Tail Cover',
      slug: 'cd-deluxe-new-model-tail-cover',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: '304-grade stainless steel tail cover for new model Hero CD Deluxe.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe (New Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgTailCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe New Model'],
      withoutFittingPrice: 1300,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 10,
      isFeatured: false
    },
    {
      name: 'Old Model Tail Cover',
      slug: 'cd-deluxe-old-model-tail-cover',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: 'Stainless steel rear tail cowl for vintage/older Hero CD Deluxe motorcycles.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgTailCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe Old Model'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 8,
      isFeatured: false
    },
    {
      name: 'Side Stand',
      slug: 'cd-deluxe-side-stand',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: 'Rugged 304-grade stainless steel side stand for Hero CD Deluxe with lifetime rust guarantee.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe'],
      withoutFittingPrice: 500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 20,
      isFeatured: false
    },
    {
      name: 'Main Stand',
      slug: 'cd-deluxe-main-stand',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: 'Heavy gauge 304-grade stainless steel center main stand for Hero CD Deluxe.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgStand],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 14,
      isFeatured: false
    },
    {
      name: 'Silver Mud Guard',
      slug: 'cd-deluxe-silver-mud-guard',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: '304-grade stainless steel silver front mud guard for Hero CD Deluxe.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Color / Finish', value: 'Silver Mirror Polish' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgMudGuardSilver],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: false
    },
    {
      name: 'Black Mud Guard',
      slug: 'cd-deluxe-black-mud-guard',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: 'Black front mud guard for Hero CD Deluxe with all-weather protective paint finish.',
      specifications: [
        { key: 'Finish', value: 'Black Coated' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' }
      ],
      images: [imgMudGuardBlack],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: true,
      stock: 15,
      isFeatured: false
    },
    {
      name: 'Chain Cover',
      slug: 'cd-deluxe-chain-cover',
      bikeCategory: 'CD Deluxe',
      category: categoryMap['cd-deluxe']._id,
      categoryName: 'CD Deluxe',
      description: '304-grade stainless steel protective chain cover for Hero CD Deluxe.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Hero CD Deluxe' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgChainCover],
      compatibleBrands: ['Hero'],
      compatibleModels: ['CD Deluxe'],
      withoutFittingPrice: 700,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 18,
      isFeatured: false
    },

    // E. PLATINA ACCESSORIES (2 products)
    {
      name: 'New Model Engine Cover',
      slug: 'platina-new-model-engine-cover',
      bikeCategory: 'Platina',
      category: categoryMap['platina']._id,
      categoryName: 'Platina',
      description: 'Custom 304-grade stainless steel engine protection cover for Bajaj Platina new models (Platina 100 / 110 H-Gear). Shielding crankcase against impacts with a lifetime rusting guarantee.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Bajaj Platina (New Model / 110)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Bajaj'],
      compatibleModels: ['Platina 100 New Model', 'Platina 110 H-Gear'],
      withoutFittingPrice: 1800,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 15,
      isFeatured: true
    },
    {
      name: 'Old Model Engine Cover',
      slug: 'platina-old-model-engine-cover',
      bikeCategory: 'Platina',
      category: categoryMap['platina']._id,
      categoryName: 'Platina',
      description: '304-grade stainless steel engine protection plate for early generation Bajaj Platina motorcycles. Rugged construction with mirror polish finish.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Bajaj Platina (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Bajaj'],
      compatibleModels: ['Platina 100 Old Model'],
      withoutFittingPrice: 1500,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 12,
      isFeatured: true
    },

    // F. PULSAR ACCESSORIES (2 products)
    {
      name: 'New Model BS6 Engine Cover',
      slug: 'pulsar-new-model-bs6-engine-cover',
      bikeCategory: 'Pulsar',
      category: categoryMap['pulsar']._id,
      categoryName: 'Pulsar',
      description: 'Aerodynamic 304-grade stainless steel engine cover tailored for Bajaj Pulsar modern BS6 chassis. Heavy-duty underbelly casing defense with lifetime rusting guarantee.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Bajaj Pulsar BS6 (125 / 150)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Bajaj'],
      compatibleModels: ['Pulsar 125 BS6', 'Pulsar 150 BS6', 'Pulsar 180'],
      withoutFittingPrice: 1800,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 16,
      isFeatured: true
    },
    {
      name: 'Old Model Engine Cover',
      slug: 'pulsar-old-model-engine-cover',
      bikeCategory: 'Pulsar',
      category: categoryMap['pulsar']._id,
      categoryName: 'Pulsar',
      description: 'Classic 304-grade stainless steel engine guard cover for older Bajaj Pulsar DTS-i editions. Reliable frame mounting with lifetime rust resistance.',
      specifications: [
        { key: 'Material', value: '304-Grade Stainless Steel' },
        { key: 'Compatibility', value: 'Bajaj Pulsar (Old Model)' },
        { key: 'Guarantee', value: 'Lifetime Rusting Guarantee' }
      ],
      images: [imgEngineCover],
      compatibleBrands: ['Bajaj'],
      compatibleModels: ['Pulsar 150 Old Model', 'Pulsar 180 Old Model'],
      withoutFittingPrice: 1000,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      fittingAvailable: true,
      stock: 14,
      isFeatured: true
    },

    // G. ADDITIONAL ACCESSORIES FOR ALL BIKES (6 products - UNCONFIGURED PRICES)
    {
      name: 'Ladies Footrest',
      slug: 'additional-ladies-footrest',
      bikeCategory: 'Additional Accessories',
      category: categoryMap['additional-accessories']._id,
      categoryName: 'Additional Accessories',
      description: 'Wide platform ergonomic pillion ladies footrest designed for comfort and safety. Engineered to fit across multiple motorcycle models.',
      specifications: [
        { key: 'Material', value: 'Heavy Duty Steel & Anti-Slip Rubber' },
        { key: 'Compatibility', value: 'Universal / All Bikes' }
      ],
      images: [imgFootrest],
      compatibleBrands: ['Universal', 'Hero', 'Bajaj', 'Royal Enfield'],
      compatibleModels: ['Splendor', 'HF Deluxe', 'CD Deluxe', 'Platina', 'Pulsar', 'Bullet'],
      withoutFittingPrice: 0,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: true,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: true,
      stock: 25,
      isFeatured: false
    },
    {
      name: 'Bike Number Plate Cover — Black',
      slug: 'additional-bike-number-plate-cover-black',
      bikeCategory: 'Additional Accessories',
      category: categoryMap['additional-accessories']._id,
      categoryName: 'Additional Accessories',
      description: 'Protective matte/gloss black frame casing for motorcycle HSRP number plates. Prevents plate bending, vibration rattling, and border weathering.',
      specifications: [
        { key: 'Color', value: 'Black' },
        { key: 'Vehicle Type', value: 'Motorcycles / Two-Wheelers' },
        { key: 'Plate Standard', value: 'Standard Indian HSRP Size' }
      ],
      images: [imgNumberPlateCover],
      compatibleBrands: ['Universal'],
      compatibleModels: ['All Two-Wheelers'],
      withoutFittingPrice: 0,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: true,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: false,
      stock: 50,
      isFeatured: false
    },
    {
      name: 'Bike Number Plate Cover — Silver',
      slug: 'additional-bike-number-plate-cover-silver',
      bikeCategory: 'Additional Accessories',
      category: categoryMap['additional-accessories']._id,
      categoryName: 'Additional Accessories',
      description: 'Polished silver metallic frame casing for motorcycle HSRP number plates. Elegant chrome styling with vibration isolation.',
      specifications: [
        { key: 'Color', value: 'Silver / Chrome' },
        { key: 'Vehicle Type', value: 'Motorcycles / Two-Wheelers' },
        { key: 'Plate Standard', value: 'Standard Indian HSRP Size' }
      ],
      images: [imgNumberPlateCover],
      compatibleBrands: ['Universal'],
      compatibleModels: ['All Two-Wheelers'],
      withoutFittingPrice: 0,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: true,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: false,
      stock: 50,
      isFeatured: false
    },
    {
      name: 'Car Number Plate Cover — Black',
      slug: 'additional-car-number-plate-cover-black',
      bikeCategory: 'Additional Accessories',
      category: categoryMap['additional-accessories']._id,
      categoryName: 'Additional Accessories',
      description: 'High-durability black border frame guard for four-wheeler / car HSRP registration plates. Protects against car washes and stone chips.',
      specifications: [
        { key: 'Color', value: 'Black' },
        { key: 'Vehicle Type', value: 'Cars / Four-Wheelers' },
        { key: 'Plate Standard', value: 'Standard Indian Car HSRP' }
      ],
      images: [imgNumberPlateCover],
      compatibleBrands: ['Universal Cars'],
      compatibleModels: ['All Cars'],
      withoutFittingPrice: 0,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: true,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: false,
      stock: 40,
      isFeatured: false
    },
    {
      name: 'Car Number Plate Cover — Silver',
      slug: 'additional-car-number-plate-cover-silver',
      bikeCategory: 'Additional Accessories',
      category: categoryMap['additional-accessories']._id,
      categoryName: 'Additional Accessories',
      description: 'Chrome silver border casing for car HSRP registration number plates. Clean premium aesthetic with rigid fastener holes.',
      specifications: [
        { key: 'Color', value: 'Silver / Chrome' },
        { key: 'Vehicle Type', value: 'Cars / Four-Wheelers' },
        { key: 'Plate Standard', value: 'Standard Indian Car HSRP' }
      ],
      images: [imgNumberPlateCover],
      compatibleBrands: ['Universal Cars'],
      compatibleModels: ['All Cars'],
      withoutFittingPrice: 0,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: true,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: false,
      stock: 40,
      isFeatured: false
    },
    {
      name: 'V-Type Footrest',
      slug: 'additional-v-type-footrest',
      bikeCategory: 'Additional Accessories',
      category: categoryMap['additional-accessories']._id,
      categoryName: 'Additional Accessories',
      description: 'Heavy V-type pillion passenger footrest providing dual-angle foot support. Engineered for comfortable posture during long journeys.',
      specifications: [
        { key: 'Type', value: 'V-Type Ergonomic Platform' },
        { key: 'Compatibility', value: 'Universal / All Bikes' }
      ],
      images: [imgFootrest],
      compatibleBrands: ['Universal', 'Hero', 'Bajaj', 'Royal Enfield'],
      compatibleModels: ['All Models'],
      withoutFittingPrice: 0,
      compareAtPrice: null,
      withFittingPrice: null,
      priceUnconfigured: true,
      is304Steel: false,
      hasRustingGuarantee: false,
      fittingAvailable: true,
      stock: 30,
      isFeatured: false
    }
  ];

  console.log(`[Official Seed] Total official products to seed: ${officialProducts.length}`);

  const activeSlugs = [];
  for (const prod of officialProducts) {
    activeSlugs.push(prod.slug);
    await Product.findOneAndUpdate(
      { slug: prod.slug },
      { $set: prod },
      { upsert: true, new: true }
    );
  }

  // Deactivate any legacy sample products that are not part of the official 46 listings
  const deactivatedRes = await Product.updateMany(
    { slug: { $nin: activeSlugs } },
    { $set: { isActive: false } }
  );
  console.log(`[Official Seed] Deactivated ${deactivatedRes.modifiedCount} legacy/unsupported products.`);

  // 4. Official Services (Phase 10: Denting, Painting, Chassis Repair, Accidental Repair)
  const officialServices = [
    {
      name: 'Denting',
      slug: 'denting',
      description: 'Expert metal dent removal and contour restoration for motorcycle fuel tanks, mudguards, and side panels. Specialized tools used to maintain metal gauge and factory symmetry.',
      price: 0,
      priceNote: 'Contact us for pricing',
      estimatedDuration: '1 - 3 Hours',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
      applicableBikeModels: ['Bullet', 'Splendor', 'HF Deluxe', 'CD Deluxe', 'Platina', 'Pulsar', 'All Bikes'],
      features: [
        'Paintless dent repair techniques where applicable',
        'Fuel tank internal inspection & flush',
        'Contour matching to original OEM curvature'
      ],
      isActive: true
    },
    {
      name: 'Painting',
      slug: 'painting',
      description: 'Professional high-gloss, matte, or custom multi-stage paint jobs. Multi-coat primer, color matching, and UV-resistant clear coat baked in clean conditions.',
      price: 0,
      priceNote: 'Contact us for pricing',
      estimatedDuration: '1 - 2 Days',
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
      applicableBikeModels: ['Bullet', 'Splendor', 'HF Deluxe', 'CD Deluxe', 'Platina', 'Pulsar', 'All Bikes'],
      features: [
        'High-grade polyurethane & epoxy primers',
        'Exact factory color code formulation',
        'Scratch-resistant clear coat buffing'
      ],
      isActive: true
    },
    {
      name: 'Chassis Repair',
      slug: 'chassis-repair',
      description: 'Heavy motorcycle frame alignment, swingarm truing, fork straightening, and high-tensile TIG/MIG welding for accident recovery or vibration damping.',
      price: 0,
      priceNote: 'Contact us for pricing',
      estimatedDuration: '2 - 4 Hours',
      image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80',
      applicableBikeModels: ['Bullet', 'Splendor', 'HF Deluxe', 'CD Deluxe', 'Platina', 'Pulsar', 'All Bikes'],
      features: [
        'Precision jig laser measurement',
        'High-tensile structural weld reinforcements',
        'Headstock bearing and swingarm pivot check'
      ],
      isActive: true
    },
    {
      name: 'Accidental Repair',
      slug: 'accidental-repair',
      description: 'Complete end-to-end accident damage rehabilitation. From front fork rebuilds, wheel truing, handlebar swaps, engine casing checks to full cosmetic restoration.',
      price: 0,
      priceNote: 'Contact us for pricing',
      estimatedDuration: 'Quote after workshop inspection',
      image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80',
      applicableBikeModels: ['Bullet', 'Splendor', 'HF Deluxe', 'CD Deluxe', 'Platina', 'Pulsar', 'All Bikes'],
      features: [
        'Complete insurance claim assistance & estimation',
        'Full chassis, electrical, and steering inspection',
        'Authentic replacement parts and custom fitting'
      ],
      isActive: true
    }
  ];

  const serviceSlugs = officialServices.map(s => s.slug);
  for (const s of officialServices) {
    await Service.findOneAndUpdate(
      { slug: s.slug },
      { $set: s },
      { upsert: true, new: true }
    );
    console.log(`[Service] Synced official service: ${s.name} (${s.slug})`);
  }

  await Service.updateMany(
    { slug: { $nin: serviceSlugs } },
    { $set: { isActive: false } }
  );

  // 5. Update SiteContent (Hero banner, 304 steel claims, no delivery charges)
  await SiteContent.findOneAndUpdate(
    { key: 'main_settings' },
    {
      $set: {
        brandName: 'Khan Bike Modification',
        tagline: '304-Grade Stainless Steel Bike Accessories & Custom Workshop Studio',
        hero: {
          smallLabel: 'KHAN BIKE MODIFICATION',
          heading: 'Strong Protection. Lasting Performance.',
          subtitle: 'Premium bike accessories crafted using 304-grade stainless steel, designed for durability and dependable protection.',
          highlightBadges: [
            '304 Grade Stainless Steel',
            'Lifetime Rusting Guarantee',
            'Accessories for Selected Bike Models'
          ],
          ctaShopText: 'Explore Accessories',
          ctaWhatsAppText: 'Contact on WhatsApp',
          bannerImages: [
            '/images/hero-motorcycle.jpg',
            'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80'
          ]
        },
        steelGuarantee: {
          title: '304-Grade Stainless Steel & Lifetime Rusting Guarantee',
          description: 'Our handcrafted stainless steel accessories are engineered from genuine high-tensile 304-grade alloy, offering maximum structural rigidity, premium mirror finish, and complete protection against all weather rust.',
          guaranteeTerms: 'Lifetime Rusting Guarantee applies specifically to all our 304-grade stainless steel crash guards, engine covers, and mounting stands. Free replacement or servicing if corrosion occurs under normal riding conditions.',
          features: [
            'High Nickel-Chromium 304 Alloy',
            'Zero-Flake Mirror Polish Finish',
            'Heavy Wall-Thickness Tubes & Plates',
            'Direct Workshop Fitting Guarantee'
          ]
        },
        'storeSettings.deliveryCharges': 0,
        'storeSettings.freeDeliveryThreshold': 0,
        'storeSettings.enableDelivery': true
      }
    },
    { upsert: true, new: true }
  );
  console.log('[Content] Synced official hero banner and steel guarantee settings.');

  console.log('[Official Seed] SUCCESS! Official catalogue initialized with exact 46 products and 4 services.');
  await mongoose.connection.close();
  process.exit(0);
}

seedOfficialCatalogue().catch(err => {
  console.error('[Seed Error]:', err);
  process.exit(1);
});
