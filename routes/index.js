const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');

// GET / - Homepage
router.get('/', async (req, res) => {
  try {
    const [vendors, featuredProducts, categories] = await Promise.all([
      User.find({ role: 'vendor', 'vendorInfo.isApproved': true, 'vendorInfo.isOpen': true })
          .select('name vendorInfo').limit(8),
      Product.find({ isFeatured: true, isAvailable: true }).populate('vendor', 'name vendorInfo').limit(12),
      Category.find({ isActive: true, parentCategory: null }).sort('sortOrder').limit(10)
    ]);
    res.render('index', { title: 'FreshBasket - Groceries & Food Delivered Fast', vendors, featuredProducts, categories });
  } catch (err) {
    console.error(err);
    res.render('index', { title: 'FreshBasket', vendors: [], featuredProducts: [], categories: [] });
  }
});

// GET /stores - All stores
router.get('/stores', async (req, res) => {
  try {
    const { category, city, q } = req.query;
    const filter = { role: 'vendor', 'vendorInfo.isApproved': true };
    if (category) filter['vendorInfo.category'] = category;
    if (city) filter['vendorInfo.city'] = new RegExp(city, 'i');
    if (q) filter['vendorInfo.storeName'] = new RegExp(q, 'i');
    const vendors = await User.find(filter).select('name vendorInfo').limit(30);
    res.render('stores', { title: 'All Stores', vendors, filters: req.query });
  } catch (err) {
    res.render('stores', { title: 'All Stores', vendors: [], filters: {} });
  }
});

// GET /store/:id - Individual store page
router.get('/store/:id', async (req, res) => {
  try {
    const vendor = await User.findOne({
      _id: req.params.id, role: 'vendor', 'vendorInfo.isApproved': true
    }).select('name vendorInfo');
    if (!vendor) return res.redirect('/stores');
    const { cat } = req.query;
    const productFilter = { vendor: vendor._id, isAvailable: true };
    if (cat) productFilter.category = cat;
    const products = await Product.find(productFilter).sort('-isFeatured createdAt');
    const categories = await Product.distinct('category', { vendor: vendor._id, isAvailable: true });
    res.render('store', { title: vendor.vendorInfo.storeName, vendor, products, categories, activeCategory: cat });
  } catch (err) {
    res.redirect('/stores');
  }
});

// GET /search
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.redirect('/');
    const products = await Product.find(
      { $text: { $search: q }, isAvailable: true },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } }).populate('vendor', 'name vendorInfo').limit(40);
    res.render('search', { title: `Search: ${q}`, products, query: q });
  } catch (err) {
    res.render('search', { title: 'Search', products: [], query: req.query.q || '' });
  }
});

module.exports = router;
