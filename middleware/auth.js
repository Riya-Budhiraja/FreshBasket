exports.ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  req.flash('error', 'Please login to continue');
  res.redirect('/auth/login');
};

exports.ensureGuest = (req, res, next) => {
  if (!req.isAuthenticated()) return next();
  res.redirect('/customer/dashboard');
};

exports.ensureRole = (...roles) => (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.flash('error', 'Please login to continue');
    return res.redirect('/auth/login');
  }
  if (!roles.includes(req.user.role)) {
    req.flash('error', 'Access denied');
    return res.redirect('/');
  }
  next();
};

exports.ensureVendorApproved = (req, res, next) => {
  if (!req.isAuthenticated()) return res.redirect('/auth/login');
  if (req.user.role !== 'vendor') return res.redirect('/');
  if (!req.user.vendorInfo?.isApproved) {
    return res.render('vendor/pending', {
      title: 'Approval Pending',
      layout: 'layouts/vendor'
    });
  }
  next();
};
