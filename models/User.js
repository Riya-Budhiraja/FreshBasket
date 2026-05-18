const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['customer', 'vendor', 'delivery', 'admin'], default: 'customer' },
  avatar: { type: String, default: '/images/default-avatar.png' },
  isActive: { type: Boolean, default: true },
  addresses: [{
    label: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: { type: Boolean, default: false }
  }],
  // Vendor specific
  vendorInfo: {
    storeName: String,
    storeDescription: String,
    storeLogo: String,
    storeBanner: String,
    category: { type: String, enum: ['restaurant', 'grocery', 'pharmacy', 'bakery', 'beverage', 'cafe', 'icecream', 'electronics'] },
    address: String,
    city: String,
    pincode: String,
    isApproved: { type: Boolean, default: false },
    isOpen: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    preparationTime: { type: Number, default: 30 }, // minutes
    minOrderAmount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 }
  },
  // Delivery partner specific
  deliveryInfo: {
    vehicleType: { type: String, enum: ['bicycle', 'motorcycle', 'car'] },
    vehicleNumber: String,
    isAvailable: { type: Boolean, default: false },
    currentLocation: { lat: Number, lng: Number },
    totalDeliveries: { type: Number, default: 0 },
    rating: { type: Number, default: 0 }
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

module.exports = mongoose.model('User', userSchema);
