const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    quantity: Number,
    thumbnail: String,
    total: Number
  }],
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'],
    default: 'pending'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  deliveryAddress: {
    label: String,
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  pricing: {
    subtotal: Number,
    deliveryFee: Number,
    discount: { type: Number, default: 0 },
    tax: Number,
    total: Number
  },
  payment: {
    method: { type: String, enum: ['cod', 'online', 'wallet'], default: 'cod' },
    status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paidAt: Date
  },
  coupon: {
    code: String,
    discount: Number
  },
  instructions: String,
  estimatedDelivery: Date,
  deliveredAt: Date,
  rating: {
    food: Number,
    delivery: Number,
    comment: String
  }
}, { timestamps: true });

// Auto-generate order number
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    this.orderNumber = 'FB' + Date.now().toString(36).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
