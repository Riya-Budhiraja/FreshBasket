const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const Wishlist = require('../models/Wishlist');

// Live order tracking
router.get('/order/:id/status', ensureAuth, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id })
    .select('status statusHistory estimatedDelivery deliveredAt deliveryPartner')
    .populate('deliveryPartner', 'name phone deliveryInfo');
  if (!order) return res.json({ success: false });
  res.json({ success: true, order });
});

// Validate coupon
router.post('/coupon/validate', ensureAuth, async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) return res.json({ success: false, message: 'Invalid coupon code' });
  if (coupon.validUntil && new Date() > coupon.validUntil) return res.json({ success: false, message: 'Coupon expired' });
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return res.json({ success: false, message: 'Coupon usage limit reached' });
  if (parseFloat(subtotal) < coupon.minOrderAmount) return res.json({ success: false, message: `Min order ₹${coupon.minOrderAmount} required` });
  const discount = coupon.type === 'percentage'
    ? Math.min(parseFloat(subtotal) * coupon.value / 100, coupon.maxDiscount || Infinity)
    : coupon.value;
  res.json({ success: true, discount: Math.round(discount), description: coupon.description });
});

// Wishlist toggle
router.post('/wishlist/toggle', ensureAuth, async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  const idx = wishlist.products.findIndex(p => p.toString() === productId);
  let added;
  if (idx > -1) { wishlist.products.splice(idx, 1); added = false; }
  else { wishlist.products.push(productId); added = true; }
  await wishlist.save();
  res.json({ success: true, added });
});

// Get wishlist count
router.get('/wishlist/count', ensureAuth, async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  res.json({ count: wishlist?.products?.length || 0 });
});

// Search suggestions
router.get('/search/suggestions', async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json([]);
  const products = await Product.find({ name: new RegExp(q, 'i'), isAvailable: true })
    .select('name thumbnail category').limit(8);
  res.json(products);
});

// Razorpay create order
router.post('/payment/create-order', ensureAuth, async (req, res) => {
  try {
    const Razorpay = require('razorpay');
    const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const { amount } = req.body;
    const order = await instance.orders.create({ amount: amount * 100, currency: 'INR', receipt: 'rcpt_' + Date.now() });
    res.json({ success: true, orderId: order.id, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.json({ success: false, message: 'Payment init failed' });
  }
});

// Product quick view
router.get('/product/:id', async (req, res) => {
  const product = await Product.findById(req.params.id).populate('vendor', 'name vendorInfo');
  if (!product) return res.json({ success: false });
  res.json({ success: true, product });
});

module.exports = router;
