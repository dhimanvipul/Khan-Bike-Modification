const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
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

const DEFAULT_SERVICE_IMAGES = {
  denting: '/images/services/denting.jpg',
  painting: '/images/services/painting.jpg',
  'chassis-repair': '/images/services/chassis-repair.jpg',
  'accidental-repair': '/images/services/accidental-repair.jpg'
};

const withResolvedServiceImage = (doc) => {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const rawImg = typeof obj.image === 'string' ? obj.image.trim() : '';
  const needsDefault =
    !rawImg ||
    rawImg.includes('image-unavailable') ||
    rawImg.includes('unsplash.com');

  if (needsDefault) {
    const key = String(obj.slug || obj.name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-');
    if (DEFAULT_SERVICE_IMAGES[key]) {
      obj.image = DEFAULT_SERVICE_IMAGES[key];
    }
  }
  return obj;
};

// @route   GET /api/services
// @desc    Get active services for public site
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ createdAt: 1 });
    res.json({ success: true, count: services.length, services: services.map(withResolvedServiceImage) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/services/all
// @desc    Get all services for admin
router.get('/all', protectAdmin, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({ success: true, count: services.length, services: services.map(withResolvedServiceImage) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/services/:slugOrId
// @desc    Get single service detail
router.get('/:slugOrId', async (req, res) => {
  try {
    const param = req.params.slugOrId;
    let service;
    if (param.match(/^[0-9a-fA-F]{24}$/)) {
      service = await Service.findById(param);
    } else {
      service = await Service.findOne({ slug: param });
    }

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({ success: true, service: withResolvedServiceImage(service) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/services
// @desc    Create new service (Admin)
router.post('/', protectAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      image,
      price,
      priceNote,
      estimatedDuration,
      applicableBikeModels,
      features,
      isActive
    } = req.body;

    if (!name || !description || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name, description, and price are required' });
    }

    let slug = slugify(name);
    const existing = await Service.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const service = await Service.create({
      name,
      slug,
      description,
      image: image || '/images/products/image-unavailable.svg',
      price: Number(price),
      priceNote,
      estimatedDuration: estimatedDuration || '1 - 2 Hours',
      applicableBikeModels: Array.isArray(applicableBikeModels) ? applicableBikeModels : ['Universal / All Bikes'],
      features: Array.isArray(features) ? features : [],
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    res.status(201).json({ success: true, service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/services/:id
// @desc    Update service (Admin)
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const updates = req.body;
    if (updates.name && updates.name !== service.name) {
      service.name = updates.name;
      service.slug = slugify(updates.name);
    }
    if (updates.description !== undefined) service.description = updates.description;
    if (updates.image !== undefined) service.image = updates.image;
    if (updates.price !== undefined) service.price = Number(updates.price);
    if (updates.priceNote !== undefined) service.priceNote = updates.priceNote;
    if (updates.estimatedDuration !== undefined) service.estimatedDuration = updates.estimatedDuration;
    if (updates.applicableBikeModels !== undefined) service.applicableBikeModels = updates.applicableBikeModels;
    if (updates.features !== undefined) service.features = updates.features;
    if (updates.isActive !== undefined) service.isActive = Boolean(updates.isActive);

    await service.save();
    res.json({ success: true, service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/services/:id
// @desc    Delete service (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    await Service.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
