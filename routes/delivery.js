const express = require('express');
const router = express.Router();
const { ensureRole } = require('../middleware/auth');
const Order = require('../models/Order');
const User = require('../models/User');

const isDelivery = ensureRole('delivery');

router.get('/dashboard', isDelivery, async (req, res) => {
  const [available, myActive, totalDeliveries] = await Promise.all([
    Order.find({ status: 'ready', deliveryPartner: null }).populate('vendor', 'name vendorInfo').populate('customer', 'name phone'),
    Order.find({ deliveryPartner: req.user._id, status: { $in: ['picked_up'] } }).populate('customer', 'name phone').populate('vendor', 'name vendorInfo'),
    Order.countDocuments({ deliveryPartner: req.user._id, status: 'delivered' })
  ]);
  res.render('delivery/dashboard', { title: 'Delivery Dashboard', layout: 'layouts/delivery', available, myActive, totalDeliveries });
});

router.post('/orders/:id/accept', isDelivery, async (req, res) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: 'ready', deliveryPartner: null },
    { deliveryPartner: req.user._id, status: 'picked_up', $push: { statusHistory: { status: 'picked_up', note: 'Picked up by delivery partner' } } },
    { new: true }
  );
  if (!order) { req.flash('error', 'Order already taken'); return res.redirect('/delivery/dashboard'); }
  req.flash('success', 'Order accepted!');
  res.redirect('/delivery/dashboard');
});

router.post('/orders/:id/deliver', isDelivery, async (req, res) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, deliveryPartner: req.user._id },
    { status: 'delivered', deliveredAt: new Date(), $push: { statusHistory: { status: 'delivered', note: 'Delivered successfully' } } },
    { new: true }
  );
  await User.findByIdAndUpdate(req.user._id, { $inc: { 'deliveryInfo.totalDeliveries': 1 } });
  req.flash('success', 'Delivery marked complete!');
  res.redirect('/delivery/dashboard');
});

router.get('/history', isDelivery, async (req, res) => {
  const orders = await Order.find({ deliveryPartner: req.user._id })
    .populate('customer', 'name').populate('vendor', 'name vendorInfo').sort('-createdAt');
  res.render('delivery/history', { title: 'Delivery History', layout: 'layouts/delivery', orders });
});

router.post('/toggle-availability', isDelivery, async (req, res) => {
  const user = await User.findById(req.user._id);
  user.deliveryInfo.isAvailable = !user.deliveryInfo.isAvailable;
  await user.save();
  res.json({ success: true, isAvailable: user.deliveryInfo.isAvailable });
});

module.exports = router;
