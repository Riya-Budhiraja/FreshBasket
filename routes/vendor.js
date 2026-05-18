const express = require('express');
const router = express.Router();
const { ensureRole, ensureVendorApproved } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const isVendor = ensureRole('vendor');

// Dashboard
router.get('/dashboard', isVendor, ensureVendorApproved, async (req, res) => {
  try {
    const [totalOrders, pendingOrders, todayRevenue, products] = await Promise.all([
      Order.countDocuments({ vendor: req.user._id }),
      Order.countDocuments({ vendor: req.user._id, status: { $in: ['pending', 'confirmed', 'preparing'] } }),
      Order.aggregate([
        { $match: { vendor: req.user._id, createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }},
        { $group: { _id: null, total: { $sum: '$pricing.total' } }}
      ]),
      Product.countDocuments({ vendor: req.user._id })
    ]);
    const recentOrders = await Order.find({ vendor: req.user._id })
      .populate('customer', 'name phone').sort('-createdAt').limit(10);
    res.render('vendor/dashboard', {
      title: 'Vendor Dashboard', layout: 'layouts/vendor',
      stats: { totalOrders, pendingOrders, todayRevenue: todayRevenue[0]?.total || 0, products },
      recentOrders
    });
  } catch (err) {
    res.render('vendor/dashboard', { title: 'Vendor Dashboard', layout: 'layouts/vendor', stats: {}, recentOrders: [] });
  }
});

// Products
router.get('/products', isVendor, ensureVendorApproved, async (req, res) => {
  const products = await Product.find({ vendor: req.user._id }).sort('-createdAt');
  res.render('vendor/products', { title: 'My Products', layout: 'layouts/vendor', products });
});

router.get('/products/new', isVendor, ensureVendorApproved, (req, res) => {
  res.render('vendor/product-form', { title: 'Add Product', layout: 'layouts/vendor', product: null });
});

router.post('/products', isVendor, ensureVendorApproved, upload.array('images', 5), async (req, res) => {
  try {
    const { name, description, category, price, discountPrice, unit, quantity, stock, isVeg, isFeatured, tags } = req.body;
    const images = req.files?.map(f => `/uploads/${f.filename}`) || [];
    await Product.create({
      vendor: req.user._id, name, description, category,
      price: parseFloat(price), discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
      unit, quantity: parseFloat(quantity), stock: parseInt(stock),
      isVeg: isVeg === 'true', isFeatured: isFeatured === 'on',
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      images, thumbnail: images[0] || '/images/product-placeholder.png'
    });
    req.flash('success', 'Product added!');
    res.redirect('/vendor/products');
  } catch (err) {
    req.flash('error', 'Failed to add product');
    res.redirect('/vendor/products/new');
  }
});

router.get('/products/:id/edit', isVendor, ensureVendorApproved, async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, vendor: req.user._id });
  if (!product) return res.redirect('/vendor/products');
  res.render('vendor/product-form', { title: 'Edit Product', layout: 'layouts/vendor', product });
});

router.put('/products/:id', isVendor, ensureVendorApproved, upload.array('images', 5), async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, vendor: req.user._id });
    if (!product) return res.redirect('/vendor/products');
    const { name, description, category, price, discountPrice, unit, quantity, stock, isVeg, isFeatured, tags } = req.body;
    Object.assign(product, {
      name, description, category,
      price: parseFloat(price), discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
      unit, quantity: parseFloat(quantity), stock: parseInt(stock),
      isVeg: isVeg === 'true', isFeatured: isFeatured === 'on',
      tags: tags ? tags.split(',').map(t => t.trim()) : []
    });
    if (req.files?.length) {
      const newImages = req.files.map(f => `/uploads/${f.filename}`);
      product.images = [...product.images, ...newImages];
      if (!product.thumbnail || product.thumbnail.includes('placeholder')) product.thumbnail = newImages[0];
    }
    await product.save();
    req.flash('success', 'Product updated!');
    res.redirect('/vendor/products');
  } catch (err) {
    req.flash('error', 'Update failed');
    res.redirect('/vendor/products');
  }
});

router.delete('/products/:id', isVendor, async (req, res) => {
  await Product.findOneAndDelete({ _id: req.params.id, vendor: req.user._id });
  req.flash('success', 'Product deleted');
  res.redirect('/vendor/products');
});

// Orders
router.get('/orders', isVendor, ensureVendorApproved, async (req, res) => {
  const { status } = req.query;
  const filter = { vendor: req.user._id };
  if (status) filter.status = status;
  const orders = await Order.find(filter).populate('customer', 'name phone').sort('-createdAt');
  res.render('vendor/orders', { title: 'Orders', layout: 'layouts/vendor', orders, activeStatus: status });
});

router.put('/orders/:id/status', isVendor, async (req, res) => {
  const { status } = req.body;
  const order = await Order.findOne({ _id: req.params.id, vendor: req.user._id });
  if (!order) return res.json({ success: false });
  order.status = status;
  order.statusHistory.push({ status, note: `Updated by vendor` });
  await order.save();
  res.json({ success: true, status });
});

// Store settings
router.get('/settings', isVendor, (req, res) => {
  res.render('vendor/settings', { title: 'Store Settings', layout: 'layouts/vendor' });
});

router.post('/settings', isVendor, upload.fields([{ name: 'storeLogo', maxCount: 1 }, { name: 'storeBanner', maxCount: 1 }]), async (req, res) => {
  const { storeName, storeDescription, preparationTime, minOrderAmount, deliveryFee, isOpen } = req.body;
  const update = {
    'vendorInfo.storeName': storeName, 'vendorInfo.storeDescription': storeDescription,
    'vendorInfo.preparationTime': parseInt(preparationTime), 'vendorInfo.minOrderAmount': parseFloat(minOrderAmount),
    'vendorInfo.deliveryFee': parseFloat(deliveryFee), 'vendorInfo.isOpen': isOpen === 'true'
  };
  if (req.files?.storeLogo) update['vendorInfo.storeLogo'] = `/uploads/${req.files.storeLogo[0].filename}`;
  if (req.files?.storeBanner) update['vendorInfo.storeBanner'] = `/uploads/${req.files.storeBanner[0].filename}`;
  await User.findByIdAndUpdate(req.user._id, update);
  req.flash('success', 'Store settings updated!');
  res.redirect('/vendor/settings');
});

module.exports = router;
