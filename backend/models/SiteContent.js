const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'main_settings'
    },
    // Branding & Header
    brandName: {
      type: String,
      default: 'Khan Bike Modification'
    },
    tagline: {
      type: String,
      default: 'Precision Bike Styling, Premium Accessories & Expert Custom Fitting'
    },
    logoUrl: {
      type: String,
      default: ''
    },
    // Hero Banner
    hero: {
      smallLabel: {
        type: String,
        default: 'KHAN BIKE MODIFICATION'
      },
      heading: {
        type: String,
        default: 'Strong Protection. Lasting Performance.'
      },
      subtitle: {
        type: String,
        default: 'Premium bike accessories crafted using 304-grade stainless steel, designed for durability and dependable protection.'
      },
      highlightBadges: {
        type: [String],
        default: [
          '304 Grade Stainless Steel',
          'Lifetime Rusting Guarantee',
          'Accessories for Selected Bike Models'
        ]
      },
      ctaShopText: {
        type: String,
        default: 'Explore Accessories'
      },
      ctaWhatsAppText: {
        type: String,
        default: 'Contact on WhatsApp'
      },
      bannerImages: {
        type: [String],
        default: []
      }
    },
    // Steel & Lifetime Rusting Guarantee Section Settings
    steelGuarantee: {
      title: {
        type: String,
        default: '304-Grade Stainless Steel & Lifetime Rusting Guarantee'
      },
      description: {
        type: String,
        default: 'Our handcrafted stainless steel accessories are engineered from genuine high-tensile 304-grade alloy, offering maximum structural rigidity, premium mirror finish, and complete protection against all weather rust.'
      },
      guaranteeTerms: {
        type: String,
        default: 'Lifetime Rusting Guarantee applies specifically to all our 304-grade stainless steel crash guards, engine covers, and mounting stands. Free replacement or servicing if corrosion occurs under normal riding conditions.'
      },
      features: {
        type: [String],
        default: [
          'High Nickel-Chromium 304 Alloy',
          'Zero-Flake Mirror Polish Finish',
          'Heavy Wall-Thickness Tubes & Plates',
          'Direct Workshop Fitting Guarantee'
        ]
      }
    },
    // Promotional Banners
    promotions: [
      {
        title: String,
        subtitle: String,
        discountText: String,
        link: String,
        imageUrl: String,
        isActive: { type: Boolean, default: true }
      }
    ],
    // About Page & Section
    about: {
      title: {
        type: String,
        default: 'About Khan Bike Modification'
      },
      story: {
        type: String,
        default: 'Khan Bike Modification is your dedicated motorcycle performance and visual styling destination. We specialize in precision accessory fitting, custom lighting, crash protection, and bespoke motorcycle aesthetics with zero compromise on safety and durability.'
      },
      experienceYears: {
        type: String,
        default: '8+ Years Crafting Custom Rides'
      },
      workshopDescription: {
        type: String,
        default: 'Equipped with specialized motorcycle tools, diagnostic gear, and genuine wiring harnesses to ensure safe and clean installations.'
      },
      highlights: {
        type: [String],
        default: [
          'Professional installation with zero wiring cut policy',
          'Compatible accessories for Hero, Honda, Royal Enfield, Yamaha & more',
          'Transparent Two-Price model: Without Fitting & With Fitting',
          'Experienced technicians specializing in performance styling'
        ]
      },
      images: {
        type: [String],
        default: ['/images/workshop-about.jpg']
      }
    },
    // Workshop Gallery
    gallery: [
      {
        title: String,
        bikeModel: String,
        imageUrl: String,
        category: { type: String, default: 'Modification' }
      }
    ],
    // Testimonials
    testimonials: [
      {
        customerName: String,
        bikeModel: String,
        comment: String,
        rating: { type: Number, default: 5 },
        date: String
      }
    ],
    // Contact Information
    contact: {
      phone: {
        type: String,
        default: '+91 98765 43210'
      },
      whatsappNumber: {
        type: String,
        default: '919416256788'
      },
      email: {
        type: String,
        default: 'support@khanbikemodification.com'
      },
      address: {
        type: String,
        default: 'Khan Bike Modification Workshop, Main Market Road, Near City Center, India'
      },
      googleMapsUrl: {
        type: String,
        default: 'https://maps.app.goo.gl/hyZHp9JRRnLN1kKk9'
      },
      embedMapUrl: {
        type: String,
        default: 'https://www.google.com/maps?q=29.2343139,77.0145548&hl=en&z=16&output=embed'
      }
    },
    // Social Links & Visibility Controls
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      facebook: { type: String, default: 'https://facebook.com' },
      youtube: { type: String, default: 'https://youtube.com' },
      whatsapp: { type: String, default: '' },
      showInstagram: { type: Boolean, default: true },
      showFacebook: { type: Boolean, default: true },
      showYoutube: { type: Boolean, default: true },
      showWhatsApp: { type: Boolean, default: true }
    },
    // WhatsApp Direct Chat Settings
    whatsappSettings: {
      phoneNumber: {
        type: String,
        default: '919416256788'
      },
      defaultMessage: {
        type: String,
        default: 'Hi Khan Bike Modification, I would like to inquire about motorcycle accessories and custom modification services.'
      },
      enableContextualMessages: {
        type: Boolean,
        default: true
      }
    },
    // Official UPI & WhatsApp Checkout Payment Settings
    upiSettings: {
      upiId: {
        type: String,
        default: '9797992897@ybl'
      },
      upiName: {
        type: String,
        default: 'Khan Bike Modification'
      },
      qrCodeUrl: {
        type: String,
        default: ''
      },
      paymentInstructions: {
        type: String,
        default: 'Pay via UPI using the QR code or UPI link, then share your payment screenshot or transaction reference on WhatsApp for verification.'
      }
    },
    // Business Hours & Scheduling
    businessHours: {
      weekdays: { type: String, default: '10:00 AM - 08:30 PM' },
      weekends: { type: String, default: '10:00 AM - 09:00 PM' },
      closedDay: { type: String, default: 'Tuesday' }
    },
    appointmentSlots: [
      {
        slot: String,
        maxBookings: { type: Number, default: 2 },
        isActive: { type: Boolean, default: true }
      }
    ],
    holidays: {
      type: [String],
      default: []
    },
    // Fulfilment & Payment Policies
    storeSettings: {
      deliveryCharges: { type: Number, default: 0 },
      freeDeliveryThreshold: { type: Number, default: 0 },
      enableDelivery: { type: Boolean, default: true },
      enablePickup: { type: Boolean, default: true },
      enableOnlinePayment: { type: Boolean, default: true },
      enableCOD: { type: Boolean, default: true },
      fittingDisclaimer: {
        type: String,
        default: 'Note: "With Fitting" option requires you to bring your motorcycle to our workshop for professional installation.'
      },
      returnPolicy: {
        type: String,
        default: 'Accessories can be returned within 7 days if unused and in original packaging. Electrical components tested before dispatch.'
      }
    }
  },
  {
    timestamps: true,
    collection: 'kbm_site_content'
  }
);

module.exports = mongoose.model('SiteContent', siteContentSchema, 'kbm_site_content');
