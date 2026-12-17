const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protectAdmin } = require('../middleware/auth');

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
};

// @route   GET /api/products
// @desc    Get filtered products for public store
router.get('/', async (req, res) => {
  try {
    const {
      category,
      brand,
      search,
      minPrice,
      maxPrice,
      inStock,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    const query = { isActive: true };

    // Category filter
    if (category && category !== 'all') {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          query.bikeCategory = new RegExp(`^${category.replace(/-/g, '[\\s-]')}$`, 'i');
        }
      }
    }

    // Bike Brand / Category filter
    if (brand && brand !== 'All') {
      query.$or = [
        { bikeCategory: new RegExp(`^${brand}$`, 'i') },
        { compatibleBrands: { $in: [new RegExp(`^${brand}$`, 'i'), 'Universal'] } },
        { compatibleModels: new RegExp(brand, 'i') }
      ];
    }

    // Text search
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { compatibleModels: searchRegex },
          { compatibleBrands: searchRegex }
        ]
      });
    }

    // Price range filter (based on withoutFittingPrice as base price)
    if (minPrice || maxPrice) {
      query.withoutFittingPrice = {};
      if (minPrice) query.withoutFittingPrice.$gte = Number(minPrice);
      if (maxPrice) query.withoutFittingPrice.$lte = Number(maxPrice);
    }

    // In stock filter
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // Deterministic sorting with _id tie-breaker so skip/limit never skips or duplicates items across pages
    let sortOptions = { createdAt: -1, _id: 1 };
    if (sort === 'price_asc') sortOptions = { withoutFittingPrice: 1, _id: 1 };
    if (sort === 'price_desc') sortOptions = { withoutFittingPrice: -1, _id: 1 };
    if (sort === 'newest') sortOptions = { createdAt: -1, _id: 1 };
    if (sort === 'popular') sortOptions = { totalSold: -1, createdAt: -1, _id: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const total = await Product.countDocuments(query);
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const safePage = Math.min(pageNum, totalPages);
    const skip = (safePage - 1) * limitNum;

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: products.length,
      total,
      totalPages,
      currentPage: safePage,
      products
    });
  } catch (error) {
    console.error('[Product List Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
router.get('/featured', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, isFeatured: true })
      .populate('category', 'name slug')
      .limit(8);
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/bestsellers
// @desc    Get best sellers (based on order volume)
router.get('/bestsellers', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .populate('category', 'name slug')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(8);
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/admin/all
// @desc    Get all products for admin panel
router.get('/admin/all', protectAdmin, async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/admin/manifest
// @desc    Get product image manifest with scan stats (Admin)
router.get('/admin/manifest', protectAdmin, async (req, res) => {
  try {
    const manifestPath = path.join(__dirname, '..', '..', 'product-image-manifest.json');
    if (!fs.existsSync(manifestPath)) {
      return res.status(404).json({ success: false, message: 'Image manifest file not found' });
    }
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(raw);

    const totalScanned = manifest.length;
    const uniqueCount = manifest.filter((m) => m.duplicateStatus !== 'binary_duplicate').length;
    const duplicateCount = manifest.filter((m) => m.duplicateStatus === 'binary_duplicate').length;
    const approvedCount = manifest.filter((m) => m.reviewStatus === 'approved').length;
    const flaggedCount = manifest.filter((m) => m.reviewStatus === 'flagged_for_review').length;

    res.json({
      success: true,
      stats: {
        totalScanned,
        uniqueCount,
        duplicateCount,
        approvedCount,
        flaggedCount
      },
      manifest
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/:slugOrId
// @desc    Get product details by slug or ID
router.get('/:slugOrId', async (req, res) => {
  try {
    const param = req.params.slugOrId;
    let product;

    if (param.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(param).populate('category', 'name slug');
    } else {
      product = await Product.findOne({ slug: param }).populate('category', 'name slug');
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Fetch related products from same category
    const relatedProducts = await Product.find({
      category: product.category ? product.category._id : null,
      _id: { $ne: product._id },
      isActive: true
    })
      .limit(4)
      .populate('category', 'name slug');

    res.json({ success: true, product, relatedProducts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/products
// @desc    Create product (Admin)
router.post('/', protectAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      specifications,
      category,
      images,
      compatibleBrands,
      compatibleModels,
      withoutFittingPrice,
      withFittingPrice,
      deliveryCharges,
      fittingAvailable,
      fittingNotes,
      stock,
      lowStockThreshold,
      isFeatured,
      isActive,
      compareAtPrice,
      bikeCategory,
      is304Steel,
      hasRustingGuarantee,
      priceUnconfigured
    } = req.body;

    if (!name || !description || !category || withoutFittingPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, category, and Without Fitting price are required'
      });
    }

    const catDoc = await Category.findById(category);
    if (!catDoc) {
      return res.status(400).json({ success: false, message: 'Invalid category specified' });
    }

    let slug = slugify(name);
    const existing = await Product.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const sanitizedImages = Array.isArray(images)
      ? images.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean)
      : [];

    const product = await Product.create({
      name,
      slug,
      description,
      specifications: Array.isArray(specifications) ? specifications : [],
      category: catDoc._id,
      categoryName: catDoc.name,
      images: sanitizedImages.length > 0 ? sanitizedImages : ['/images/products/image-unavailable.svg'],
      compatibleBrands: Array.isArray(compatibleBrands) && compatibleBrands.length > 0 ? compatibleBrands : ['Universal'],
      compatibleModels: Array.isArray(compatibleModels) && compatibleModels.length > 0 ? compatibleModels : ['All Models'],
      bikeCategory: bikeCategory || catDoc.name || 'Bullet',
      withoutFittingPrice: Number(withoutFittingPrice),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
      withFittingPrice: withFittingPrice !== undefined && withFittingPrice !== null && withFittingPrice !== '' ? Number(withFittingPrice) : null,
      deliveryCharges: deliveryCharges !== undefined && deliveryCharges !== null && deliveryCharges !== '' ? Math.max(0, Number(deliveryCharges) || 0) : 0,
      priceUnconfigured: Boolean(priceUnconfigured),
      is304Steel: Boolean(is304Steel),
      hasRustingGuarantee: Boolean(hasRustingGuarantee),
      fittingAvailable: fittingAvailable !== undefined ? Boolean(fittingAvailable) : true,
      fittingNotes: fittingNotes || 'Fitted at Khan Bike Modification workshop by expert technicians.',
      stock: Number(stock !== undefined ? stock : 10),
      lowStockThreshold: Number(lowStockThreshold || 3),
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    console.error('[Create Product Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product (Admin)
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updates = req.body;

    if (updates.name && updates.name !== product.name) {
      product.name = updates.name;
      product.slug = slugify(updates.name);
    }
    if (updates.description !== undefined) product.description = updates.description;
    if (updates.specifications !== undefined) product.specifications = updates.specifications;
    if (updates.category) {
      const cat = await Category.findById(updates.category);
      if (cat) {
        product.category = cat._id;
        product.categoryName = cat.name;
      }
    }
    if (Array.isArray(updates.images)) {
      const sanitizedImages = updates.images.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean);
      if (sanitizedImages.length > 0) {
        product.images = sanitizedImages;
      }
    }
    if (updates.compatibleBrands !== undefined) product.compatibleBrands = updates.compatibleBrands;
    if (updates.compatibleModels !== undefined) product.compatibleModels = updates.compatibleModels;
    if (updates.bikeCategory !== undefined) product.bikeCategory = updates.bikeCategory;
    
    // TWO-PRICE SYSTEM & REFERENCE DISCOUNT CONFIGURATION
    if (updates.withoutFittingPrice !== undefined) product.withoutFittingPrice = Number(updates.withoutFittingPrice);
    if (updates.compareAtPrice !== undefined) {
      product.compareAtPrice = updates.compareAtPrice ? Number(updates.compareAtPrice) : null;
    }
    if (updates.withFittingPrice !== undefined) {
      product.withFittingPrice = updates.withFittingPrice !== null && updates.withFittingPrice !== '' ? Number(updates.withFittingPrice) : null;
    }
    if (updates.deliveryCharges !== undefined) {
      product.deliveryCharges = updates.deliveryCharges !== null && updates.deliveryCharges !== ''
        ? Math.max(0, Number(updates.deliveryCharges) || 0)
        : 0;
    }
    if (updates.priceUnconfigured !== undefined) product.priceUnconfigured = Boolean(updates.priceUnconfigured);
    if (updates.is304Steel !== undefined) product.is304Steel = Boolean(updates.is304Steel);
    if (updates.hasRustingGuarantee !== undefined) product.hasRustingGuarantee = Boolean(updates.hasRustingGuarantee);
    if (updates.fittingAvailable !== undefined) product.fittingAvailable = Boolean(updates.fittingAvailable);
    if (updates.fittingNotes !== undefined) product.fittingNotes = updates.fittingNotes;
    
    if (updates.stock !== undefined) product.stock = Number(updates.stock);
    if (updates.lowStockThreshold !== undefined) product.lowStockThreshold = Number(updates.lowStockThreshold);
    if (updates.isFeatured !== undefined) product.isFeatured = Boolean(updates.isFeatured);
    if (updates.isActive !== undefined) product.isActive = Boolean(updates.isActive);

    await product.save();
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PATCH /api/products/:id/stock
// @desc    Quick update stock (Admin)
router.patch('/:id/stock', protectAdmin, async (req, res) => {
  try {
    const { stock } = req.body;
    if (stock === undefined || stock < 0) {
      return res.status(400).json({ success: false, message: 'Valid stock number is required' });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock: Number(stock) },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PATCH /api/products/:id/images
// @desc    Update only product images & review status without modifying prices or inventory (Admin)
router.patch('/:id/images', protectAdmin, async (req, res) => {
  try {
    const { images, imageReviewStatus } = req.body;
    const sanitizedImages = Array.isArray(images)
      ? images.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean)
      : [];
    if (sanitizedImages.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one valid image is required' });
    }

    const updateFields = { images: sanitizedImages };
    if (imageReviewStatus) {
      updateFields.imageReviewStatus = imageReviewStatus;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product, message: 'Product images updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
