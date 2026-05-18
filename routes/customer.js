const express = require('express');
const router = express.Router();
const { ensureRole } = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const Wishlist = require('../models/Wishlist');

const isCustomer = ensureRole('customer');

// Dashboard
router.get('/dashboard', isCustomer, async (req, res) => {
  try {
    const recentOrders = await Order.find({ customer: req.user._id })
      .populate('vendor', 'name vendorInfo').sort('-createdAt').limit(5);
    res.render('customer/dashboard', { title: 'My Account', recentOrders });
  } catch (err) {
    res.render('customer/dashboard', { title: 'My Account', recentOrders: [] });
  }
});

// Orders list
router.get('/orders', isCustomer, async (req, res) => {
  const orders = await Order.find({ customer: req.user._id })
    .populate('vendor', 'name vendorInfo').sort('-createdAt');
  res.render('customer/orders', { title: 'My Orders', orders });
});

// Order detail
router.get('/orders/:id', isCustomer, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id })
    .populate('vendor', 'name vendorInfo')
    .populate('deliveryPartner', 'name phone deliveryInfo');
  if (!order) return res.redirect('/customer/orders');
  res.render('customer/order-detail', { title: `Order #${order.orderNumber}`, order });
});

// Profile
router.get('/profile', isCustomer, (req, res) => {
  res.render('customer/profile', { title: 'My Profile' });
});

router.post('/profile', isCustomer, async (req, res) => {
  const { name, phone } = req.body;
  await User.findByIdAndUpdate(req.user._id, { name, phone });
  req.flash('success', 'Profile updated!');
  res.redirect('/customer/profile');
});

// Addresses
router.get('/addresses', isCustomer, (req, res) => {
  res.render('customer/addresses', { title: 'My Addresses' });
});

router.post('/addresses', isCustomer, async (req, res) => {
  const { label, street, city, state, pincode, isDefault } = req.body;
  const user = await User.findById(req.user._id);
  if (isDefault) user.addresses.forEach(a => (a.isDefault = false));
  user.addresses.push({ label, street, city, state, pincode, isDefault: !!isDefault });
  await user.save();
  req.flash('success', 'Address added!');
  res.redirect('/customer/addresses');
});

router.delete('/addresses/:idx', isCustomer, async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.splice(req.params.idx, 1);
  await user.save();
  req.flash('success', 'Address removed!');
  res.redirect('/customer/addresses');
});

// ── Wishlist ──────────────────────────────────────────────────────────────────
router.get('/wishlist', isCustomer, async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate({ path: 'products', populate: { path: 'vendor', select: 'name vendorInfo' } });
  res.render('customer/wishlist', { title: 'My Wishlist', products: wishlist?.products || [] });
});

// ── Cart (session-based) ──────────────────────────────────────────────────────
router.get('/cart', isCustomer, async (req, res) => {
  const cart = req.session.cart || [];
  let cartItems = [], vendor = null;
  if (cart.length) {
    const products = await Product.find({ _id: { $in: cart.map(i => i.productId) } })
      .populate('vendor', 'name vendorInfo');
    cartItems = cart.map(c => {
      const product = products.find(p => p._id.toString() === c.productId);
      return product ? { ...c, product } : null;
    }).filter(Boolean);
    if (cartItems.length) vendor = cartItems[0].product.vendor;
  }
  res.render('customer/cart', { title: 'My Cart', cartItems, vendor });
});

router.post('/cart/add', isCustomer, async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.json({ success: false, message: 'Product not found' });

  if (!req.session.cart) req.session.cart = [];

  // Single-vendor cart check
  if (req.session.cart.length) {
    const firstProduct = await Product.findById(req.session.cart[0].productId);
    if (firstProduct && firstProduct.vendor.toString() !== product.vendor.toString()) {
      return res.json({ success: false, message: 'Your cart has items from another store. Clear cart to continue.' });
    }
  }

  const idx = req.session.cart.findIndex(i => i.productId === productId);
  if (idx > -1) req.session.cart[idx].quantity += parseInt(quantity);
  else req.session.cart.push({ productId, quantity: parseInt(quantity), price: product.discountPrice || product.price });

  const cartCount = req.session.cart.reduce((s, i) => s + i.quantity, 0);
  res.json({ success: true, cartCount });
});

router.post('/cart/update', isCustomer, (req, res) => {
  const { productId, quantity } = req.body;
  if (!req.session.cart) req.session.cart = [];
  const idx = req.session.cart.findIndex(i => i.productId === productId);
  if (idx > -1) {
    if (parseInt(quantity) <= 0) req.session.cart.splice(idx, 1);
    else req.session.cart[idx].quantity = parseInt(quantity);
  }
  res.json({ success: true });
});

router.post('/cart/clear', isCustomer, (req, res) => {
  req.session.cart = [];
  res.json({ success: true });
});

// ── Checkout ──────────────────────────────────────────────────────────────────
router.get('/checkout', isCustomer, async (req, res) => {
  const cart = req.session.cart || [];
  if (!cart.length) return res.redirect('/customer/cart');
  const products = await Product.find({ _id: { $in: cart.map(i => i.productId) } })
    .populate('vendor', 'vendorInfo');
  const cartItems = cart.map(c => ({
    ...c, product: products.find(p => p._id.toString() === c.productId)
  })).filter(i => i.product);
  const vendor = cartItems[0]?.product?.vendor;
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = vendor?.vendorInfo?.deliveryFee || 0;
  const tax = Math.round(subtotal * 0.05);
  res.render('customer/checkout', {
    title: 'Checkout', cartItems, vendor, subtotal, deliveryFee, tax,
    total: subtotal + deliveryFee + tax,
    razorpayKey: process.env.RAZORPAY_KEY_ID
  });
});

router.post('/checkout/place', isCustomer, async (req, res) => {
  try {
    const cart = req.session.cart || [];
    if (!cart.length) return res.redirect('/customer/cart');
    const { addressIdx, paymentMethod, instructions, couponCode } = req.body;

    const products = await Product.find({ _id: { $in: cart.map(i => i.productId) } }).populate('vendor');
    const cartItems = cart.map(c => ({ ...c, product: products.find(p => p._id.toString() === c.productId) })).filter(i => i.product);
    const vendor = cartItems[0]?.product?.vendor;
    const address = req.user.addresses[parseInt(addressIdx)];
    if (!address) { req.flash('error', 'Please select a delivery address'); return res.redirect('/customer/checkout'); }

    const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const deliveryFee = vendor?.vendorInfo?.deliveryFee || 0;
    let discount = 0;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && subtotal >= coupon.minOrderAmount) {
        discount = coupon.type === 'percentage'
          ? Math.min(subtotal * coupon.value / 100, coupon.maxDiscount || Infinity)
          : coupon.value;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }
    const tax = Math.round((subtotal - discount) * 0.05);
    const total = subtotal + deliveryFee - discount + tax;

    const order = await Order.create({
      customer: req.user._id,
      vendor: vendor._id,
      items: cartItems.map(i => ({
        product: i.product._id, name: i.product.name,
        price: i.price, quantity: i.quantity,
        thumbnail: i.product.thumbnail,
        total: i.price * i.quantity
      })),
      deliveryAddress: address,
      pricing: { subtotal, deliveryFee, discount, tax, total },
      payment: { method: paymentMethod, status: 'pending' },
      instructions,
      statusHistory: [{ status: 'pending', note: 'Order placed by customer' }]
    });

    req.session.cart = [];
    req.flash('success', `🎉 Order #${order.orderNumber} placed successfully!`);
    res.redirect(`/customer/orders/${order._id}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to place order. Please try again.');
    res.redirect('/customer/checkout');
  }
});

module.exports = router;
