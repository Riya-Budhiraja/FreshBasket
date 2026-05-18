// Add to customer.js routes
// GET /customer/wishlist
// (append to customer routes file)
const Wishlist = require('../models/Wishlist');

module.exports.wishlistRoute = async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products', populate: { path: 'vendor', select: 'name vendorInfo' }
  });
  res.render('customer/wishlist', { title: 'My Wishlist', products: wishlist?.products || [] });
};
