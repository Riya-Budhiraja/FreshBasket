const express = require('express');
const router = express.Router();
const passport = require('passport');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { ensureGuest } = require('../middleware/auth');

// GET /auth/login
router.get('/login', ensureGuest, (req, res) => {
  res.render('auth/login', { title: 'Login', layout: 'layouts/auth' });
});

// POST /auth/login
router.post('/login', ensureGuest, (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.flash('error', info.message);
      return res.redirect('/auth/login');
    }
    req.logIn(user, (err) => {
      if (err) return next(err);
      req.flash('success', `Welcome back, ${user.name}!`);
      const redirectMap = {
        customer: '/customer/dashboard',
        vendor: '/vendor/dashboard',
        admin: '/admin/dashboard',
        delivery: '/delivery/dashboard'
      };
      return res.redirect(redirectMap[user.role] || '/');
    });
  })(req, res, next);
});

// GET /auth/register
router.get('/register', ensureGuest, (req, res) => {
  res.render('auth/register', { title: 'Create Account', layout: 'layouts/auth', errors: [] });
});

// POST /auth/register
router.post('/register', ensureGuest, [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['customer', 'vendor', 'delivery']).withMessage('Invalid role')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/register', {
      title: 'Create Account', layout: 'layouts/auth',
      errors: errors.array(), formData: req.body
    });
  }
  try {
    const { name, email, password, phone, role } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      req.flash('error', 'Email already registered');
      return res.redirect('/auth/register');
    }
    const userData = { name, email, password, phone, role };

    if (role === 'vendor') {
      const { storeName, storeCategory, storeAddress, storeCity, storePincode } = req.body;
      userData.vendorInfo = {
        storeName, category: storeCategory,
        address: storeAddress, city: storeCity, pincode: storePincode,
        isApproved: false
      };
    }

    await User.create(userData);
    req.flash('success', role === 'vendor'
      ? 'Registration successful! Your store will be reviewed within 24 hours.'
      : 'Account created! Please login.');
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Registration failed. Please try again.');
    res.redirect('/auth/register');
  }
});

// GET /auth/logout
router.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    req.session.cart = [];
    req.flash('success', 'Logged out successfully');
    res.redirect('/');
  });
});

module.exports = router;
