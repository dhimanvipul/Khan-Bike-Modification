require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Service = require('../models/Service');
const SiteContent = require('../models/SiteContent');

const TARGET_DB_NAME = 'khan_bike_modification';

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/khan_bike_modification';
  console.log(`[Seed Script] Connecting to: ${uri}`);

  const conn = await mongoose.connect(uri, {
    dbName: TARGET_DB_NAME,
    autoIndex: true
  });

  if (conn.connection.name !== TARGET_DB_NAME) {
    console.error(`[ERROR] Connection is to '${conn.connection.name}', not '${TARGET_DB_NAME}'! Aborting.`);
    process.exit(1);
  }

  console.log(`[Seed Script] Verified dedicated database: '${TARGET_DB_NAME}'`);

  // 1. Initial Admin
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@khanbikemodification.com').toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@KBM2026!';
    await Admin.create({
      name: 'Khan Bike Modification Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'superadmin',
      isActive: true
    });
    console.log(`[Admin] Created initial admin: ${adminEmail}`);
  } else {
    console.log(`[Admin] Admin ${adminEmail} already exists. Preserving.`);
  }

  // 2. Default Site Content
  let siteContent = await SiteContent.findOne({ key: 'main_settings' });
  if (!siteContent) {
    siteContent = await SiteContent.create({
      key: 'main_settings',
      brandName: 'Khan Bike Modification',
      tagline: 'Precision Bike Styling, Premium Accessories & Expert Custom Fitting',
      hero: {
        heading: 'Upgrade Your Ride',
        subtitle: 'Discover high-performance motorcycle accessories and custom modification services. Choose without fitting for direct delivery or get it professionally installed at our workshop.',
        badgeText: '★ High-Performance Motorcycle Studio & Custom Accessories',
        ctaShopText: 'Explore Accessories',
        ctaBookText: 'Book Modification Slot',
        bannerImages: [
          'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80',
          'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1600&q=80'
        ]
      },
      about: {
        title: 'Khan Bike Modification Workshop',
        story: 'Khan Bike Modification is your dedicated motorcycle performance and visual styling destination. We specialize in precision accessory fitting, custom lighting, crash protection, and bespoke motorcycle aesthetics with zero compromise on safety and durability.',
        experienceYears: '8+ Years Crafting Custom Rides',
        workshopDescription: 'Equipped with dedicated motorcycle diagnostic tools, hydraulic bike lifts, and clean wiring harnesses to ensure zero wiring cuts.',
        highlights: [
          'Professional installation with zero wiring cut policy',
          'Compatible accessories for Hero, Honda, Royal Enfield, Yamaha & more',
          'Transparent Two-Price model: Without Fitting & With Fitting',
          'Experienced technicians specializing in custom styling'
        ],
        images: [
          '/images/workshop-about.jpg'
        ]
      },
      gallery: [
        {
          title: 'Royal Enfield Classic 350 Matte Black Custom',
          bikeModel: 'Royal Enfield Classic 350',
          imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
          category: 'Retro Styling'
        },
        {
          title: 'Yamaha R15 V4 Aerodynamic Winglets & LED Setup',
          bikeModel: 'Yamaha R15 V4',
          imageUrl: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
          category: 'Sport Mod'
        },
        {
          title: 'Hunter 350 Custom Bar-End Mirrors & LED Indicators',
          bikeModel: 'Royal Enfield Hunter 350',
          imageUrl: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80',
          category: 'Urban Custom'
        },
        {
          title: 'Hero Xpulse 200 Touring Crash Guards & Aux Lights',
          bikeModel: 'Hero Xpulse 200',
          imageUrl: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80',
          category: 'Adventure Touring'
        }
      ],
      testimonials: [
        {
          customerName: 'Rahul Sharma',
          bikeModel: 'Royal Enfield Classic 350',
          comment: 'Got the projector LED headlight and crash guard installed. The fitting was clean, neat wiring with couplers, and the staff was very knowledgeable.',
          rating: 5,
          date: 'October 2026'
        },
        {
          customerName: 'Aman Verma',
          bikeModel: 'Yamaha MT-15',
          comment: 'Bought adjustable levers and bar-end mirrors with fitting. The two-price system makes it so transparent. Highly recommended!',
          rating: 5,
          date: 'September 2026'
        }
      ],
      contact: {
        phone: '+91 98765 43210',
        whatsappNumber: process.env.WHATSAPP_NUMBER || '919876543210',
        email: 'info@khanbikemodification.com',
        address: 'Khan Bike Modification, Main Bike Market Road, Opposite Royal Enfield Service, Delhi NCR',
        googleMapsUrl: 'https://maps.google.com',
        embedMapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14015.688000412354!2d77.2090212!3d28.5721115!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce2daa9eb4d0b%3A0x717971125923e61!2sDelhi!5e0!3m2!1sen!2sin!4v1690000000000!5m2!1sen!2sin'
      },
      socialLinks: {
        instagram: 'https://instagram.com/khanbikemodification',
        facebook: 'https://facebook.com/khanbikemodification',
        youtube: 'https://youtube.com/@khanbikemodification'
      },
      whatsappSettings: {
        phoneNumber: process.env.WHATSAPP_NUMBER || '919876543210',
        defaultMessage: 'Hi Khan Bike Modification, I am interested in motorcycle accessories and custom modification services.',
        enableContextualMessages: true
      },
      businessHours: {
        weekdays: '10:00 AM - 08:30 PM',
        weekends: '10:00 AM - 09:00 PM',
        closedDay: 'Tuesday'
      },
      appointmentSlots: [
        { slot: '10:00 AM - 11:30 AM', maxBookings: 2, isActive: true },
        { slot: '11:30 AM - 01:00 PM', maxBookings: 2, isActive: true },
        { slot: '02:00 PM - 03:30 PM', maxBookings: 2, isActive: true },
        { slot: '03:30 PM - 05:00 PM', maxBookings: 2, isActive: true },
        { slot: '05:00 PM - 06:30 PM', maxBookings: 2, isActive: true },
        { slot: '06:30 PM - 08:00 PM', maxBookings: 2, isActive: true }
      ],
      storeSettings: {
        deliveryCharges: 99,
        freeDeliveryThreshold: 1999,
        enableDelivery: true,
        enablePickup: true,
        enableOnlinePayment: true,
        enableCOD: true,
        fittingDisclaimer: 'Note: "With Fitting" option includes professional installation at our workshop by expert technicians.',
        returnPolicy: '7-day replacement for manufacturing defects. Electrical items are quality tested prior to dispatch.'
      }
    });
    console.log('[Content] Created initial site content');
  }

  // 3. Categories
  const categoryData = [
    {
      name: 'LED Lights & Indicators',
      slug: 'led-lights-indicators',
      description: 'High-intensity LED headlights, sequential turn indicators, and auxiliary fog lamps for unmatched road visibility.',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Mirrors & Handlebars',
      slug: 'mirrors-handlebars',
      description: 'CNC machined bar-end mirrors, clip-on handles, and aerodynamic stealth rearview mirrors.',
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Crash Guards & Sliders',
      slug: 'crash-guards-protection',
      description: 'Heavy-duty tubular engine guards, frame sliders, and exhaust protectors designed to safeguard your machine.',
      image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Levers & Foot Controls',
      slug: 'levers-controls',
      description: '6-stage adjustable brake and clutch levers, anti-slip footpegs, and heel-toe gear shifters.',
      image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Touring & Luggage',
      slug: 'touring-accessories',
      description: 'Top racks, saddle stays, mobile phone holders with vibration dampeners, and touring windshields.',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Cosmetic Styling & Decals',
      slug: 'cosmetic-styling',
      description: 'Tank pads, rim tapes, aerodynamic winglets, and custom graphics wraps.',
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const categoryMap = {};
  for (const cat of categoryData) {
    let doc = await Category.findOne({ slug: cat.slug });
    if (!doc) {
      doc = await Category.create(cat);
      console.log(`[Category] Created: ${cat.name}`);
    }
    categoryMap[cat.slug] = doc;
  }

  // 4. Products with Two-Price System
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const productsData = [
      {
        name: 'Hyper-Beam Dual Projector LED Headlight',
        slug: 'hyper-beam-dual-projector-led-headlight',
        category: categoryMap['led-lights-indicators']._id,
        categoryName: 'LED Lights & Indicators',
        description: '7-inch round dual projector headlight with bright white DRL halo ring and amber turn signal integration. High lumen output with sharp cutoff beam preventing oncoming glare.',
        specifications: [
          { key: 'Wattage', value: '75W High Beam / 45W Low Beam' },
          { key: 'Color Temperature', value: '6000K Pure White' },
          { key: 'Waterproof Rating', value: 'IP67 Submersible' },
          { key: 'Connector', value: 'Standard H4 Plug & Play' }
        ],
        images: [
          '/images/workshop-about.jpg'
        ],
        compatibleBrands: ['Royal Enfield', 'Honda', 'Hero', 'Universal'],
        compatibleModels: ['Classic 350', 'Bullet 350', 'Hunter 350', 'Hness CB350', 'Splendor Plus'],
        // TWO-PRICE SYSTEM:
        withoutFittingPrice: 1850,
        withFittingPrice: 2250,
        fittingAvailable: true,
        fittingNotes: 'Includes headlight cup alignment, socket conversion, and beam level calibration at our workshop.',
        stock: 15,
        isFeatured: true,
        totalSold: 28
      },
      {
        name: 'Aero-Flow Sequential LED Turn Indicators (Set of 4)',
        slug: 'aero-flow-sequential-led-indicators',
        category: categoryMap['led-lights-indicators']._id,
        categoryName: 'LED Lights & Indicators',
        description: 'Dynamic sweeping sequential amber turn indicators with daytime running light accent. Flexible rubber stem prevents breakage during accidental drops.',
        specifications: [
          { key: 'Quantity', value: 'Set of 4 indicators' },
          { key: 'Animation', value: 'Smooth Flowing Sequential' },
          { key: 'Stem', value: 'High Flexibility Rubber' },
          { key: 'Voltage', value: '12V DC' }
        ],
        images: [
          'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80'
        ],
        compatibleBrands: ['Yamaha', 'Hero', 'Honda', 'Royal Enfield', 'KTM', 'Universal'],
        compatibleModels: ['R15 V3/V4', 'MT-15', 'Hunter 350', 'Duke 200/390', 'Hornet 2.0', 'Xpulse 200'],
        withoutFittingPrice: 799,
        withFittingPrice: 1099,
        fittingAvailable: true,
        fittingNotes: 'Installed with LED flasher relay adjustment to ensure proper blinker speed.',
        stock: 30,
        isFeatured: true,
        totalSold: 45
      },
      {
        name: 'CNC Stealth Aluminium Bar-End Mirrors (Pair)',
        slug: 'cnc-stealth-bar-end-mirrors',
        category: categoryMap['mirrors-handlebars']._id,
        categoryName: 'Mirrors & Handlebars',
        description: 'Aerodynamic CNC machined T6 aluminum bar-end rearview mirrors with anti-glare blue convex glass for wider field of view without vibration blur.',
        specifications: [
          { key: 'Material', value: 'CNC 6061 T6 Aluminum' },
          { key: 'Glass Type', value: 'Blue Tinted Anti-Glare Convex' },
          { key: 'Mounting', value: 'Expanding collet for 7/8" handlebars' },
          { key: 'Adjustability', value: '360° Rotatable Joint' }
        ],
        images: [
          'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80'
        ],
        compatibleBrands: ['Royal Enfield', 'Yamaha', 'Honda', 'KTM', 'Bajaj', 'Universal'],
        compatibleModels: ['Hunter 350', 'Continental GT 650', 'MT-15', 'CB300R', 'Pulsar NS200'],
        withoutFittingPrice: 1150,
        withFittingPrice: 1350,
        fittingAvailable: true,
        fittingNotes: 'Fitted securely with threadlocker to prevent loosening from handlebar vibrations.',
        stock: 20,
        isFeatured: true,
        totalSold: 34
      },
      {
        name: 'Heavy-Duty Diamond Engine Crash Guard with Sliders',
        slug: 'heavy-duty-diamond-crash-guard',
        category: categoryMap['crash-guards-protection']._id,
        categoryName: 'Crash Guards & Sliders',
        description: 'Robust 32mm heavy-gauge cold-rolled steel crash guard with replaceable Delrin sliders. Matte black powder-coated finish resistant to rust and scratches.',
        specifications: [
          { key: 'Pipe Diameter', value: '32mm Heavy Gauge' },
          { key: 'Coating', value: 'Electrostatically Powder Coated Matte Black' },
          { key: 'Sliders', value: 'Impact-absorbing Delrin Puck' },
          { key: 'Mounting Points', value: 'Direct Chassis Frame Bolt-On' }
        ],
        images: [
          'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80'
        ],
        compatibleBrands: ['Royal Enfield'],
        compatibleModels: ['Classic 350 Reborn', 'Bullet 350 New', 'Hunter 350', 'Meteor 350'],
        withoutFittingPrice: 2450,
        withFittingPrice: 2850,
        fittingAvailable: true,
        fittingNotes: 'Installed with high-tensile bolts and torque specs for engine frame integrity.',
        stock: 12,
        isFeatured: true,
        totalSold: 22
      },
      {
        name: '6-Stage CNC Adjustable Foldable Levers (Pair)',
        slug: 'cnc-adjustable-foldable-levers',
        category: categoryMap['levers-controls']._id,
        categoryName: 'Levers & Foot Controls',
        description: 'Precision engineered brake and clutch levers featuring 6-click distance adjustments to fit any hand size. Foldable 90-degree hinge prevents snapping in accidental falls.',
        specifications: [
          { key: 'Material', value: 'Billet 6061-T6 Aluminum' },
          { key: 'Feature', value: 'Foldable 90° & Extendable length' },
          { key: 'Adjustment', value: '6-Position Click Dial' }
        ],
        images: [
          'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'
        ],
        compatibleBrands: ['Yamaha', 'KTM', 'Bajaj', 'Honda'],
        compatibleModels: ['R15 V3/V4', 'MT-15', 'Duke 200/250/390', 'Pulsar RS200/NS200', 'Hornet 2.0'],
        withoutFittingPrice: 950,
        withFittingPrice: 1150,
        fittingAvailable: true,
        fittingNotes: 'Includes clutch cable freeplay check and brake master cylinder plunger alignment.',
        stock: 25,
        isFeatured: false,
        totalSold: 19
      },
      {
        name: 'All-Weather Mobile Phone Mount with Anti-Vibration Damper',
        slug: 'anti-vibration-phone-mount',
        category: categoryMap['touring-accessories']._id,
        categoryName: 'Touring & Luggage',
        description: 'Heavy duty motorcycle phone mount with 4-axis silicone vibration dampeners that isolate road shocks, protecting modern smartphone camera sensors and optical image stabilizers.',
        specifications: [
          { key: 'Vibration Protection', value: 'Silicone Shock Isolator Base' },
          { key: 'Phone Sizes', value: '4.7" to 7.2" Screen Sizes' },
          { key: 'Charger', value: 'Optional Quick Charge 3.0 USB port' },
          { key: 'Clamp', value: 'Aluminium Handlebar Clamp 22mm-32mm' }
        ],
        images: [
          'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80'
        ],
        compatibleBrands: ['Universal'],
        compatibleModels: ['All Motorcycles & Scooters'],
        withoutFittingPrice: 1299,
        withFittingPrice: 1499,
        fittingAvailable: true,
        fittingNotes: 'Includes neat hidden wiring to ignition switch for USB charging without battery drain.',
        stock: 18,
        isFeatured: true,
        totalSold: 39
      }
    ];

    for (const prod of productsData) {
      await Product.create(prod);
      console.log(`[Product] Created: ${prod.name}`);
    }
  }

  // 5. Modification & Installation Services
  const serviceCount = await Service.countDocuments();
  if (serviceCount === 0) {
    const servicesData = [
      {
        name: 'LED Headlight & Fog Light Installation',
        slug: 'led-headlight-fog-installation',
        description: 'Complete professional wiring and fitting of auxiliary fog lamps, projector headlights, and relay kits. Zero wire cutting with OEM-style waterproof couplers.',
        price: 350,
        priceNote: 'Starting from ₹350, depends on auxiliary wiring and relay setup',
        estimatedDuration: '1 - 2 Hours',
        image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
        applicableBikeModels: ['Royal Enfield', 'Hero Xpulse', 'Yamaha R15/MT', 'All Bikes'],
        features: [
          'Waterproof relay and fuse harness installation',
          'Switch integration on handlebar without drilling',
          'Accurate beam focus alignment on workshop test wall',
          'Battery load test'
        ]
      },
      {
        name: 'Crash Guard & Frame Slider Fitting',
        slug: 'crash-guard-fitting',
        description: 'Secure chassis bolt-on installation of diamond guards, leg protectors, and engine belly pans with torque precision.',
        price: 250,
        priceNote: 'Starting from ₹250 for standard guards',
        estimatedDuration: '45 - 60 Minutes',
        image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80',
        applicableBikeModels: ['Royal Enfield Classic/Hunter', 'Yamaha MT-15', 'KTM Duke', 'Hero Splendor/Xpulse'],
        features: [
          'High tensile grade 8.8 / 10.9 fasteners used',
          'Vibration isolation washers',
          'Alignment check with steering sweep'
        ]
      },
      {
        name: 'Bar-End Mirrors & Handlebar Upgrades',
        slug: 'handlebar-mirror-fitting',
        description: 'Removal of stock mirrors, handlebar end-cap tapping, collet installation, and clip-on handlebar positioning for sporty ergonomics.',
        price: 200,
        priceNote: 'Starting from ₹200 for mirrors, ₹450 for full handlebar swap',
        estimatedDuration: '30 - 45 Minutes',
        image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80',
        applicableBikeModels: ['Hunter 350', 'Continental GT', 'R15 V4', 'MT-15', 'All Bikes'],
        features: [
          'Anti-vibration expansion inserts',
          'Thread-locking compound application',
          'Rider eye-line adjustment'
        ]
      },
      {
        name: 'Brake & Clutch Levers Adjustment & Fitting',
        slug: 'levers-fitting-adjustment',
        description: 'Installation of adjustable levers with clutch cable lubrication, master cylinder clearance check, and ergonomic lever reach calibration.',
        price: 150,
        priceNote: 'Fixed fitting charge: ₹150',
        estimatedDuration: '20 - 30 Minutes',
        image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
        applicableBikeModels: ['Universal / All Motorcycles'],
        features: [
          'Clutch cable free play check',
          'Brake switch contact verification',
          'Smooth pivot lubrication'
        ]
      },
      {
        name: 'Touring Luggage Rack & Saddle Stay Fitting',
        slug: 'touring-rack-saddle-stay-fitting',
        description: 'Installation of heavy duty top luggage plates, saddle bag stays, and jerry can mounts for long-distance adventure touring.',
        price: 300,
        priceNote: 'Starting from ₹300',
        estimatedDuration: '45 - 60 Minutes',
        image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80',
        applicableBikeModels: ['Royal Enfield Classic/Himalayan', 'Hero Xpulse 200', 'Honda CB350'],
        features: [
          'Rear sub-frame mount inspection',
          'Symmetric saddle stay alignment',
          'Load test verification'
        ]
      },
      {
        name: 'General Modification Consultation & Inspection',
        slug: 'modification-consultation',
        description: 'Meet our lead technician at the workshop to inspect your bike, discuss custom paint/wraps, lighting ergonomics, and receive a transparent project quote.',
        price: 100,
        priceNote: 'Adjustable against any accessory or service purchase',
        estimatedDuration: '30 Minutes',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
        applicableBikeModels: ['All Motorcycles'],
        features: [
          'One-on-one consultation with master customizer',
          'Compatibility assessment for aftermarket parts',
          'Transparent quotation and timeline'
        ]
      }
    ];

    for (const s of servicesData) {
      await Service.create(s);
      console.log(`[Service] Created: ${s.name}`);
    }
  }

  console.log('[Seed Script] Complete! All dedicated collections initialized.');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch(err => {
  console.error('[Seed Error]:', err);
  process.exit(1);
});
