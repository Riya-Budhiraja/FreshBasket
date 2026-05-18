const express = require('express');
const router = express.Router();
const { ensureRole } = require('../middleware/auth');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const isAdmin = ensureRole('admin');

// Dashboard
router.get('/dashboard', isAdmin, async (req, res) => {
  const [totalUsers, totalVendors, totalOrders, pendingVendors] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'vendor' }),
    Order.countDocuments(),
    User.countDocuments({ role: 'vendor', 'vendorInfo.isApproved': false })
  ]);
  const revenueData = await Order.aggregate([
    { $match: { 'payment.status': 'paid' } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$pricing.total' } } },
    { $sort: { _id: -1 } }, { $limit: 7 }
  ]);
  const recentOrders = await Order.find().populate('customer', 'name').populate('vendor', 'name vendorInfo').sort('-createdAt').limit(10);
  res.render('admin/dashboard', {
    title: 'Admin Dashboard', layout: 'layouts/admin',
    stats: { totalUsers, totalVendors, totalOrders, pendingVendors },
    revenueData, recentOrders
  });
});

// Vendors
router.get('/vendors', isAdmin, async (req, res) => {
  const vendors = await User.find({ role: 'vendor' }).sort('-createdAt');
  res.render('admin/vendors', { title: 'Vendors', layout: 'layouts/admin', vendors });
});

router.put('/vendors/:id/approve', isAdmin, async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { 'vendorInfo.isApproved': true });
  req.flash('success', 'Vendor approved!');
  res.redirect('/admin/vendors');
});

router.put('/vendors/:id/toggle', isAdmin, async (req, res) => {
  const vendor = await User.findById(req.params.id);
  vendor.isActive = !vendor.isActive;
  await vendor.save();
  res.json({ success: true, isActive: vendor.isActive });
});

// Users
router.get('/users', isAdmin, async (req, res) => {
  const users = await User.find({ role: { $ne: 'admin' } }).sort('-createdAt');
  res.render('admin/users', { title: 'Users', layout: 'layouts/admin', users });
});

// Orders
router.get('/orders', isAdmin, async (req, res) => {
  const orders = await Order.find()
    .populate('customer', 'name').populate('vendor', 'name vendorInfo').sort('-createdAt').limit(100);
  res.render('admin/orders', { title: 'All Orders', layout: 'layouts/admin', orders });
});

// Coupons
router.get('/coupons', isAdmin, async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.render('admin/coupons', { title: 'Coupons', layout: 'layouts/admin', coupons });
});

router.post('/coupons', isAdmin, async (req, res) => {
  const { code, description, type, value, minOrderAmount, maxDiscount, usageLimit, validFrom, validUntil } = req.body;
  await Coupon.create({ code, description, type, value, minOrderAmount, maxDiscount, usageLimit, validFrom, validUntil });
  req.flash('success', 'Coupon created!');
  res.redirect('/admin/coupons');
});

router.delete('/coupons/:id', isAdmin, async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  req.flash('success', 'Coupon deleted');
  res.redirect('/admin/coupons');
});

// Delivery Partners
router.get('/delivery-partners', isAdmin, async (req, res) => {
  const partners = await User.find({ role: 'delivery' }).sort('-createdAt');
  res.render('admin/delivery-partners', { title: 'Delivery Partners', layout: 'layouts/admin', partners });
});

module.exports = router;
