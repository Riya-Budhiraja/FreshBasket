/**
 * FreshBasket — Database Seeder
 * Run: node seed.js
 * Seeds: 1 admin, 2 vendors, 10 products, 3 delivery partners, 2 coupons
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ DB connected'))
  .catch(err => { console.error(err); process.exit(1); });

async function seed() {
  try {
    // Clear existing data
    await Promise.all([User.deleteMany(), Product.deleteMany(), Coupon.deleteMany()]);
    console.log('🗑️  Cleared existing data');

    // ── Admin ──────────────────────────────────────────
    await User.create([
      { name: 'Super Admin', email: 'admin@freshbasket.com', password: 'admin123', role: 'admin', phone: '9000000001' },
      { name: 'Support Admin', email: 'support@freshbasket.com', password: 'admin123', role: 'admin', phone: '9000000012' },
      { name: 'Operations Admin', email: 'ops@freshbasket.com', password: 'admin123', role: 'admin', phone: '9000000013' }
    ]);
    console.log('👑 Admins created: admin@freshbasket.com, support@freshbasket.com, ops@freshbasket.com / admin123');

    // ── Vendors ────────────────────────────────────────
    const grocery = await User.create({
      name: 'Ravi Sharma', email: 'vendor@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000002',
      vendorInfo: {
        storeName: 'Ravi\'s Fresh Mart', storeDescription: 'Fresh vegetables, fruits and daily essentials delivered fast.',
        category: 'grocery', address: '12, MG Road', city: 'Bangalore', pincode: '560001',
        isApproved: true, isOpen: true, rating: 4.5, totalRatings: 120,
        preparationTime: 20, minOrderAmount: 99, deliveryFee: 0,
        storeBanner: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=200&h=200&fit=crop'
      }
    });

    const restaurant = await User.create({
      name: 'Priya Nair', email: 'restaurant@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000003',
      vendorInfo: {
        storeName: 'Spice Garden', storeDescription: 'Authentic South Indian & North Indian cuisine, freshly prepared.',
        category: 'restaurant', address: '45, Koramangala 5th Block', city: 'Bangalore', pincode: '560095',
        isApproved: true, isOpen: true, rating: 4.7, totalRatings: 280,
        preparationTime: 30, minOrderAmount: 149, deliveryFee: 30,
        storeBanner: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=200&h=200&fit=crop'
      }
    });

    const bakery = await User.create({
      name: 'Amit Patel', email: 'bakery@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000007',
      vendorInfo: {
        storeName: 'Golden Crust Bakery', storeDescription: 'Freshly baked breads, cakes, and pastries made daily.',
        category: 'bakery', address: '78, Brigade Road', city: 'Bangalore', pincode: '560025',
        isApproved: true, isOpen: true, rating: 4.3, totalRatings: 95,
        preparationTime: 15, minOrderAmount: 50, deliveryFee: 20,
        storeBanner: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=200&fit=crop'
      }
    });

    const beverage = await User.create({
      name: 'Sneha Reddy', email: 'beverage@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000008',
      vendorInfo: {
        storeName: 'Sip & Chill Beverages', storeDescription: 'Wide range of cold drinks, juices, and refreshing beverages.',
        category: 'beverage', address: '23, Residency Road', city: 'Bangalore', pincode: '560025',
        isApproved: true, isOpen: true, rating: 4.6, totalRatings: 180,
        preparationTime: 5, minOrderAmount: 30, deliveryFee: 15,
        storeBanner: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&h=200&fit=crop'
      }
    });

    const pharmacy = await User.create({
      name: 'Dr. Rajesh Kumar', email: 'pharmacy@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000009',
      vendorInfo: {
        storeName: 'HealthFirst Pharmacy', storeDescription: 'Medicines, healthcare products, and wellness essentials.',
        category: 'pharmacy', address: '56, Commercial Street', city: 'Bangalore', pincode: '560001',
        isApproved: true, isOpen: true, rating: 4.8, totalRatings: 320,
        preparationTime: 10, minOrderAmount: 25, deliveryFee: 0,
        storeBanner: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&h=200&fit=crop'
      }
    });

    const grocery2 = await User.create({
      name: 'Meera Singh', email: 'grocery2@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000010',
      vendorInfo: {
        storeName: 'Green Valley Supermart', storeDescription: 'Organic and fresh produce with premium quality groceries.',
        category: 'grocery', address: '34, Indiranagar 100ft Road', city: 'Bangalore', pincode: '560038',
        isApproved: true, isOpen: true, rating: 4.4, totalRatings: 150,
        preparationTime: 25, minOrderAmount: 75, deliveryFee: 25,
        storeBanner: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop'
      }
    });

    const fastfood = await User.create({
      name: 'Vikram Joshi', email: 'fastfood@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000011',
      vendorInfo: {
        storeName: 'Quick Bites Corner', storeDescription: 'Delicious fast food, burgers, pizzas, and snacks.',
        category: 'restaurant', address: '67, Koramangala 4th Block', city: 'Bangalore', pincode: '560034',
        isApproved: true, isOpen: true, rating: 4.2, totalRatings: 200,
        preparationTime: 20, minOrderAmount: 100, deliveryFee: 35,
        storeBanner: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=200&h=200&fit=crop'
      }
    });

    const cafe = await User.create({
      name: 'Kavita Menon', email: 'cafe@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000014',
      vendorInfo: {
        storeName: 'Brew & Beans Cafe', storeDescription: 'Premium coffee, teas, and light bites in a cozy atmosphere.',
        category: 'cafe', address: '89, Church Street', city: 'Bangalore', pincode: '560001',
        isApproved: true, isOpen: true, rating: 4.6, totalRatings: 175,
        preparationTime: 10, minOrderAmount: 80, deliveryFee: 25,
        storeBanner: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=200&h=200&fit=crop'
      }
    });

    const icecream = await User.create({
      name: 'Rahul Gupta', email: 'icecream@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000015',
      vendorInfo: {
        storeName: 'Scoops & Smiles', storeDescription: 'Artisanal ice creams, gelatos, and frozen treats.',
        category: 'icecream', address: '45, Lavelle Road', city: 'Bangalore', pincode: '560001',
        isApproved: true, isOpen: true, rating: 4.4, totalRatings: 220,
        preparationTime: 5, minOrderAmount: 60, deliveryFee: 20,
        storeBanner: 'https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=200&fit=crop'
      }
    });

    const electronics = await User.create({
      name: 'Arun Sharma', email: 'electronics@freshbasket.com',
      password: 'vendor123', role: 'vendor', phone: '9000000016',
      vendorInfo: {
        storeName: 'TechHub Electronics', storeDescription: 'Latest gadgets, accessories, and electronic essentials.',
        category: 'electronics', address: '123, Rajajinagar', city: 'Bangalore', pincode: '560010',
        isApproved: true, isOpen: true, rating: 4.3, totalRatings: 145,
        preparationTime: 15, minOrderAmount: 200, deliveryFee: 50,
        storeBanner: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1200&h=400&fit=crop',
        storeLogo: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200&h=200&fit=crop'
      }
    });

    console.log('🏪 Vendors created: vendor@freshbasket.com / vendor123');
    console.log('🍽️  Restaurant created: restaurant@freshbasket.com / vendor123');
    console.log('🥐 Bakery created: bakery@freshbasket.com / vendor123');
    console.log('🥤 Beverage created: beverage@freshbasket.com / vendor123');
    console.log('💊 Pharmacy created: pharmacy@freshbasket.com / vendor123');
    console.log('🛒 Grocery 2 created: grocery2@freshbasket.com / vendor123');
    console.log('🍔 Fast Food created: fastfood@freshbasket.com / vendor123');
    console.log('☕ Cafe created: cafe@freshbasket.com / vendor123');
    console.log('🍨 Ice Cream created: icecream@freshbasket.com / vendor123');
    console.log('📱 Electronics created: electronics@freshbasket.com / vendor123');

    // ── Delivery Partners ──────────────────────────────
    await User.create([
      { name: 'Arjun Kumar', email: 'rider1@freshbasket.com', password: 'rider123', role: 'delivery', phone: '9000000004', deliveryInfo: { vehicleType: 'motorcycle', vehicleNumber: 'KA01AB1234', isAvailable: true } },
      { name: 'Sonu Singh', email: 'rider2@freshbasket.com', password: 'rider123', role: 'delivery', phone: '9000000005', deliveryInfo: { vehicleType: 'bicycle', vehicleNumber: 'N/A', isAvailable: false } },
      { name: 'Rajesh Patel', email: 'rider3@freshbasket.com', password: 'rider123', role: 'delivery', phone: '9000000017', deliveryInfo: { vehicleType: 'motorcycle', vehicleNumber: 'KA02CD5678', isAvailable: true } },
      { name: 'Priya Sharma', email: 'rider4@freshbasket.com', password: 'rider123', role: 'delivery', phone: '9000000018', deliveryInfo: { vehicleType: 'motorcycle', vehicleNumber: 'KA03EF9012', isAvailable: true } },
      { name: 'Amit Kumar', email: 'rider5@freshbasket.com', password: 'rider123', role: 'delivery', phone: '9000000019', deliveryInfo: { vehicleType: 'bicycle', vehicleNumber: 'N/A', isAvailable: false } }
    ]);
    console.log('🏍️  Delivery partners created: rider1@freshbasket.com to rider5@freshbasket.com / rider123');

    // ── Customer ───────────────────────────────────────
    await User.create([
      { name: 'Anjali Verma', email: 'customer@freshbasket.com', password: 'customer123', role: 'customer', phone: '9000000006', addresses: [{ label: 'Home', street: '23, 1st Main, Indiranagar', city: 'Bangalore', state: 'Karnataka', pincode: '560038', isDefault: true }] },
      { name: 'Rohit Singh', email: 'customer2@freshbasket.com', password: 'customer123', role: 'customer', phone: '9000000020', addresses: [{ label: 'Office', street: '456, Outer Ring Road', city: 'Bangalore', state: 'Karnataka', pincode: '560037', isDefault: true }] },
      { name: 'Sneha Patel', email: 'customer3@freshbasket.com', password: 'customer123', role: 'customer', phone: '9000000021', addresses: [{ label: 'Home', street: '789, Jayanagar 4th Block', city: 'Bangalore', state: 'Karnataka', pincode: '560011', isDefault: true }] },
      { name: 'Vikram Rao', email: 'customer4@freshbasket.com', password: 'customer123', role: 'customer', phone: '9000000022', addresses: [{ label: 'Apartment', street: '321, Koramangala 1st Block', city: 'Bangalore', state: 'Karnataka', pincode: '560034', isDefault: true }] }
    ]);
    console.log('👤 Customers created: customer@freshbasket.com to customer4@freshbasket.com / customer123');

    // ── Products ───────────────────────────────────────
    const groceryProducts = [
      { vendor: grocery._id, name: 'Fresh Tomatoes', description: 'Farm-fresh, juicy red tomatoes', category: 'Vegetables', price: 60, discountPrice: 45, unit: 'kg', quantity: 1, stock: 200, isVeg: true, isFeatured: true, tags: ['fresh', 'organic'], images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Basmati Rice', description: 'Premium long-grain aged basmati', category: 'Grains', price: 180, discountPrice: 149, unit: 'kg', quantity: 1, stock: 150, isVeg: true, isFeatured: true, tags: ['rice', 'staple'], images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Organic Spinach', description: 'Fresh pesticide-free spinach', category: 'Vegetables', price: 40, unit: 'bunch', quantity: 1, stock: 80, isVeg: true, tags: ['organic', 'greens'], images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Amul Butter', description: 'Pasteurised table butter', category: 'Dairy', price: 55, unit: 'piece', quantity: 100, stock: 120, isVeg: true, isFeatured: false, tags: ['dairy', 'butter'], images: ['https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Alphonso Mango', description: 'Sweet Ratnagiri Alphonso mangoes', category: 'Fruits', price: 280, discountPrice: 240, unit: 'kg', quantity: 1, stock: 60, isVeg: true, isFeatured: true, tags: ['seasonal', 'mango'], images: ['https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Toned Milk', description: 'Fresh 500ml toned milk pouch', category: 'Dairy', price: 28, unit: 'ml', quantity: 500, stock: 300, isVeg: true, tags: ['milk', 'dairy'], images: ['https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Fresh Onions', description: 'Red onions, perfect for cooking', category: 'Vegetables', price: 35, unit: 'kg', quantity: 1, stock: 150, isVeg: true, tags: ['onion', 'cooking'], images: ['https://images.unsplash.com/photo-1582515073490-39981397c445?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1582515073490-39981397c445?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Potatoes', description: 'Fresh potatoes for all your needs', category: 'Vegetables', price: 25, unit: 'kg', quantity: 1, stock: 180, isVeg: true, tags: ['potato', 'vegetable'], images: ['https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=150&fit=crop' },
      { vendor: grocery._id, name: 'Cheddar Cheese', description: 'Sharp cheddar cheese block', category: 'Dairy', price: 120, unit: 'piece', quantity: 200, stock: 45, isVeg: true, tags: ['cheese', 'dairy'], images: ['https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&h=150&fit=crop' }
    ];

    const restaurantProducts = [
      { vendor: restaurant._id, name: 'Masala Dosa', description: 'Crispy dosa with spiced potato filling, sambar and 2 chutneys', category: 'South Indian', price: 89, unit: 'piece', quantity: 1, stock: 50, isVeg: true, isFeatured: true, tags: ['dosa', 'breakfast'], images: ['https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=200&h=150&fit=crop' },
      { vendor: restaurant._id, name: 'Paneer Butter Masala', description: 'Creamy tomato-based gravy with soft paneer cubes', category: 'North Indian', price: 220, discountPrice: 199, unit: 'piece', quantity: 1, stock: 40, isVeg: true, isFeatured: true, tags: ['paneer', 'curry'], images: ['https://images.unsplash.com/photo-1618449840665-9ed506d73a34?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1618449840665-9ed506d73a34?w=200&h=150&fit=crop' },
      { vendor: restaurant._id, name: 'Chicken Biryani', description: 'Aromatic basmati rice with tender chicken, dum-cooked', category: 'Rice', price: 280, discountPrice: 249, unit: 'piece', quantity: 1, stock: 30, isVeg: false, isFeatured: true, tags: ['biryani', 'chicken'], images: ['https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&h=150&fit=crop' },
      { vendor: restaurant._id, name: 'Veg Fried Rice', description: 'Indo-Chinese style wok-tossed fried rice with vegetables', category: 'Chinese', price: 160, unit: 'piece', quantity: 1, stock: 35, isVeg: true, tags: ['rice', 'chinese'], images: ['https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=200&h=150&fit=crop' },
      { vendor: restaurant._id, name: 'Idli Sambar', description: 'Steamed rice cakes with lentil soup and chutneys', category: 'South Indian', price: 65, unit: 'plate', quantity: 1, stock: 45, isVeg: true, tags: ['idli', 'breakfast'], images: ['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=200&h=150&fit=crop' },
      { vendor: restaurant._id, name: 'Chana Masala', description: 'Spicy chickpea curry with aromatic spices', category: 'North Indian', price: 140, unit: 'bowl', quantity: 1, stock: 35, isVeg: true, tags: ['chana', 'curry'], images: ['https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=150&fit=crop' },
      { vendor: restaurant._id, name: 'Fish Curry', description: 'Tangy fish curry with coconut milk and spices', category: 'Seafood', price: 260, unit: 'piece', quantity: 1, stock: 25, isVeg: false, tags: ['fish', 'curry'], images: ['https://images.unsplash.com/photo-1559847844-5315695dadae?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=200&h=150&fit=crop' }
    ];

    const bakeryProducts = [
      { vendor: bakery._id, name: 'White Bread Loaf', description: 'Freshly baked soft white bread loaf', category: 'Bread', price: 45, unit: 'loaf', quantity: 400, stock: 25, isVeg: true, tags: ['bread', 'bakery'], images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=150&fit=crop' },
      { vendor: bakery._id, name: 'Chocolate Cake', description: 'Rich chocolate cake with creamy frosting', category: 'Cakes', price: 350, discountPrice: 299, unit: 'kg', quantity: 1, stock: 10, isVeg: true, isFeatured: true, tags: ['cake', 'chocolate'], images: ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=200&h=150&fit=crop' },
      { vendor: bakery._id, name: 'Croissants', description: 'Buttery, flaky French croissants', category: 'Pastries', price: 25, unit: 'piece', quantity: 1, stock: 40, isVeg: true, tags: ['croissant', 'pastry'], images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=150&fit=crop' },
      { vendor: bakery._id, name: 'Brown Bread', description: 'Whole wheat healthy bread loaf', category: 'Bread', price: 55, unit: 'loaf', quantity: 400, stock: 20, isVeg: true, tags: ['brown-bread', 'healthy'], images: ['https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=200&h=150&fit=crop' },
      { vendor: bakery._id, name: 'Vanilla Cupcakes', description: 'Soft vanilla cupcakes with buttercream', category: 'Cakes', price: 180, unit: 'pack', quantity: 6, stock: 15, isVeg: true, tags: ['cupcake', 'vanilla'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' },
      { vendor: bakery._id, name: 'Danish Pastries', description: 'Sweet and flaky Danish pastries', category: 'Pastries', price: 35, unit: 'piece', quantity: 1, stock: 30, isVeg: true, tags: ['danish', 'pastry'], images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=150&fit=crop' }
    ];

    const beverageProducts = [
      { vendor: beverage._id, name: 'Coca Cola', description: 'Classic cola drink, 600ml bottle', category: 'Soft Drinks', price: 40, unit: 'bottle', quantity: 600, stock: 100, isVeg: true, tags: ['cola', 'drink'], images: ['https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=200&h=150&fit=crop' },
      { vendor: beverage._id, name: 'Fresh Orange Juice', description: 'Freshly squeezed orange juice, 250ml', category: 'Juices', price: 60, unit: 'ml', quantity: 250, stock: 30, isVeg: true, isFeatured: true, tags: ['juice', 'orange'], images: ['https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=200&h=150&fit=crop' },
      { vendor: beverage._id, name: 'Mineral Water', description: 'Pure mineral water, 1 litre bottle', category: 'Water', price: 20, unit: 'litre', quantity: 1, stock: 80, isVeg: true, tags: ['water', 'mineral'], images: ['https://images.unsplash.com/photo-1559839914-17aae19cec71?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1559839914-17aae19cec71?w=200&h=150&fit=crop' },
      { vendor: beverage._id, name: 'Pepsi', description: 'Refreshing cola drink, 600ml bottle', category: 'Soft Drinks', price: 38, unit: 'bottle', quantity: 600, stock: 90, isVeg: true, tags: ['pepsi', 'cola'], images: ['https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=200&h=150&fit=crop' },
      { vendor: beverage._id, name: 'Apple Juice', description: 'Fresh apple juice, 250ml carton', category: 'Juices', price: 55, unit: 'ml', quantity: 250, stock: 35, isVeg: true, tags: ['juice', 'apple'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' },
      { vendor: beverage._id, name: 'Sparkling Water', description: 'Carbonated mineral water, 750ml', category: 'Water', price: 35, unit: 'ml', quantity: 750, stock: 60, isVeg: true, tags: ['sparkling', 'water'], images: ['https://images.unsplash.com/photo-1581006852262-e4307cf6283a?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?w=200&h=150&fit=crop' }
    ];

    const pharmacyProducts = [
      { vendor: pharmacy._id, name: 'Paracetamol 500mg', description: 'Pain relief tablets, strip of 10', category: 'Medicines', price: 15, unit: 'strip', quantity: 10, stock: 50, isVeg: true, tags: ['medicine', 'pain-relief'], images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&h=150&fit=crop' },
      { vendor: pharmacy._id, name: 'Vitamin C Tablets', description: 'Immunity booster, 60 tablets', category: 'Supplements', price: 180, discountPrice: 150, unit: 'bottle', quantity: 60, stock: 20, isVeg: true, isFeatured: true, tags: ['vitamin', 'immunity'], images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=200&h=150&fit=crop' },
      { vendor: pharmacy._id, name: 'Face Mask Pack', description: 'Surgical face masks, pack of 50', category: 'Health', price: 250, unit: 'pack', quantity: 50, stock: 15, isVeg: true, tags: ['mask', 'health'], images: ['https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=200&h=150&fit=crop' },
      { vendor: pharmacy._id, name: 'Ibuprofen 400mg', description: 'Anti-inflammatory tablets, strip of 10', category: 'Medicines', price: 25, unit: 'strip', quantity: 10, stock: 40, isVeg: true, tags: ['medicine', 'anti-inflammatory'], images: ['https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=200&h=150&fit=crop' },
      { vendor: pharmacy._id, name: 'Multivitamin Tablets', description: 'Daily multivitamin supplement, 30 tablets', category: 'Supplements', price: 220, unit: 'bottle', quantity: 30, stock: 25, isVeg: true, tags: ['multivitamin', 'supplement'], images: ['https://images.unsplash.com/photo-1550572017-edd951aa8ca9?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1550572017-edd951aa8ca9?w=200&h=150&fit=crop' },
      { vendor: pharmacy._id, name: 'Hand Sanitizer', description: 'Alcohol-based hand sanitizer, 500ml', category: 'Health', price: 120, unit: 'ml', quantity: 500, stock: 30, isVeg: true, tags: ['sanitizer', 'hygiene'], images: ['https://images.unsplash.com/photo-1583947215259-37954b86ca6a?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1583947215259-37954b86ca6a?w=200&h=150&fit=crop' }
    ];

    const grocery2Products = [
      { vendor: grocery2._id, name: 'Organic Bananas', description: 'Fresh organic bananas, rich in potassium', category: 'Fruits', price: 50, unit: 'kg', quantity: 1, stock: 60, isVeg: true, isFeatured: true, tags: ['banana', 'organic'], images: ['https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=150&fit=crop' },
      { vendor: grocery2._id, name: 'Brown Rice', description: 'Nutritious brown rice, 1kg pack', category: 'Grains', price: 120, unit: 'kg', quantity: 1, stock: 40, isVeg: true, tags: ['rice', 'brown'], images: ['https://images.unsplash.com/photo-1536304993881-ff6e9aefacd9?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1536304993881-ff6e9aefacd9?w=200&h=150&fit=crop' },
      { vendor: grocery2._id, name: 'Greek Yogurt', description: 'Thick and creamy Greek yogurt, 400g', category: 'Dairy', price: 85, unit: 'g', quantity: 400, stock: 25, isVeg: true, tags: ['yogurt', 'greek'], images: ['https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=150&fit=crop' },
      { vendor: grocery2._id, name: 'Quinoa', description: 'Organic quinoa, superfood grain', category: 'Grains', price: 200, unit: 'kg', quantity: 1, stock: 30, isVeg: true, tags: ['quinoa', 'superfood'], images: ['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=150&fit=crop' },
      { vendor: grocery2._id, name: 'Almonds', description: 'Premium quality almonds, 500g pack', category: 'Nuts', price: 350, unit: 'g', quantity: 500, stock: 20, isVeg: true, tags: ['almonds', 'nuts'], images: ['https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=200&h=150&fit=crop' },
      { vendor: grocery2._id, name: 'Coconut Oil', description: 'Pure virgin coconut oil, 500ml', category: 'Oils', price: 180, unit: 'ml', quantity: 500, stock: 35, isVeg: true, tags: ['coconut-oil', 'organic'], images: ['https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=200&h=150&fit=crop' }
    ];

    const fastfoodProducts = [
      { vendor: fastfood._id, name: 'Cheese Burger', description: 'Juicy beef patty with cheese, lettuce and tomato', category: 'Burgers', price: 120, discountPrice: 99, unit: 'piece', quantity: 1, stock: 20, isVeg: false, isFeatured: true, tags: ['burger', 'cheese'], images: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=150&fit=crop' },
      { vendor: fastfood._id, name: 'Margherita Pizza', description: 'Classic pizza with tomato sauce, mozzarella and basil', category: 'Pizza', price: 250, unit: 'large', quantity: 1, stock: 15, isVeg: true, tags: ['pizza', 'margherita'], images: ['https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=150&fit=crop' },
      { vendor: fastfood._id, name: 'French Fries', description: 'Crispy golden fries with seasoning', category: 'Sides', price: 80, unit: 'portion', quantity: 1, stock: 30, isVeg: true, tags: ['fries', 'crispy'], images: ['https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200&h=150&fit=crop' },
      { vendor: fastfood._id, name: 'Chicken Nuggets', description: 'Crispy breaded chicken nuggets, 6 pieces', category: 'Chicken', price: 140, unit: 'pieces', quantity: 6, stock: 25, isVeg: false, tags: ['nuggets', 'chicken'], images: ['https://images.unsplash.com/photo-1562967914-608f82602010?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1562967914-608f82602010?w=200&h=150&fit=crop' },
      { vendor: fastfood._id, name: 'Veggie Burger', description: 'Plant-based patty burger with fresh veggies', category: 'Burgers', price: 110, unit: 'piece', quantity: 1, stock: 18, isVeg: true, tags: ['veggie-burger', 'vegetarian'], images: ['https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=200&h=200&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=200&h=150&fit=crop' },
      { vendor: fastfood._id, name: 'Onion Rings', description: 'Crispy battered onion rings', category: 'Sides', price: 90, unit: 'portion', quantity: 1, stock: 28, isVeg: true, tags: ['onion-rings', 'crispy'], images: ['https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=200&h=150&fit=crop' }
    ];

    const cafeProducts = [
      { vendor: cafe._id, name: 'Espresso', description: 'Rich and bold espresso shot', category: 'Coffee', price: 60, unit: 'cup', quantity: 1, stock: 100, isVeg: true, tags: ['espresso', 'coffee'], images: ['https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=200&h=150&fit=crop' },
      { vendor: cafe._id, name: 'Cappuccino', description: 'Classic cappuccino with steamed milk foam', category: 'Coffee', price: 120, unit: 'cup', quantity: 1, stock: 80, isVeg: true, isFeatured: true, tags: ['cappuccino', 'coffee'], images: ['https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=200&h=150&fit=crop' },
      { vendor: cafe._id, name: 'Green Tea', description: 'Organic green tea, refreshing and healthy', category: 'Tea', price: 80, unit: 'cup', quantity: 1, stock: 70, isVeg: true, tags: ['green-tea', 'healthy'], images: ['https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=200&h=150&fit=crop' },
      { vendor: cafe._id, name: 'Croissant Sandwich', description: 'Ham and cheese croissant sandwich', category: 'Sandwiches', price: 150, unit: 'piece', quantity: 1, stock: 25, isVeg: false, tags: ['croissant', 'sandwich'], images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=150&fit=crop' },
      { vendor: cafe._id, name: 'Blueberry Muffin', description: 'Fresh blueberry muffin with streusel topping', category: 'Pastries', price: 90, unit: 'piece', quantity: 1, stock: 30, isVeg: true, tags: ['muffin', 'blueberry'], images: ['https://images.unsplash.com/photo-1587668178277-295251f900ce?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?w=200&h=150&fit=crop' },
      { vendor: cafe._id, name: 'Iced Latte', description: 'Cold brewed coffee with milk over ice', category: 'Coffee', price: 140, unit: 'cup', quantity: 1, stock: 60, isVeg: true, tags: ['iced-latte', 'cold-coffee'], images: ['https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=200&h=150&fit=crop' }
    ];

    const icecreamProducts = [
      { vendor: icecream._id, name: 'Vanilla Ice Cream', description: 'Classic vanilla ice cream, 500ml tub', category: 'Ice Cream', price: 180, unit: 'ml', quantity: 500, stock: 40, isVeg: true, isFeatured: true, tags: ['vanilla', 'ice-cream'], images: ['https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=200&h=150&fit=crop' },
      { vendor: icecream._id, name: 'Chocolate Ice Cream', description: 'Rich chocolate ice cream, 500ml tub', category: 'Ice Cream', price: 190, unit: 'ml', quantity: 500, stock: 35, isVeg: true, tags: ['chocolate', 'ice-cream'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' },
      { vendor: icecream._id, name: 'Strawberry Gelato', description: 'Italian-style strawberry gelato, 300ml cup', category: 'Gelato', price: 160, unit: 'ml', quantity: 300, stock: 25, isVeg: true, tags: ['strawberry', 'gelato'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' },
      { vendor: icecream._id, name: 'Mint Chocolate Chip', description: 'Refreshing mint ice cream with chocolate chips', category: 'Ice Cream', price: 200, unit: 'ml', quantity: 500, stock: 30, isVeg: true, tags: ['mint', 'chocolate-chip'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' },
      { vendor: icecream._id, name: 'Pistachio Kulfi', description: 'Traditional Indian pistachio kulfi', category: 'Kulfi', price: 120, unit: 'piece', quantity: 1, stock: 45, isVeg: true, tags: ['pistachio', 'kulfi'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' },
      { vendor: icecream._id, name: 'Sundae Bowl', description: 'Ice cream sundae with toppings and sauce', category: 'Sundaes', price: 220, unit: 'bowl', quantity: 1, stock: 20, isVeg: true, tags: ['sundae', 'toppings'], images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=150&fit=crop' }
    ];

    const electronicsProducts = [
      { vendor: electronics._id, name: 'Wireless Earbuds', description: 'Bluetooth wireless earbuds with noise cancellation', category: 'Audio', price: 2999, discountPrice: 2499, unit: 'pair', quantity: 1, stock: 15, isVeg: true, isFeatured: true, tags: ['earbuds', 'wireless'], images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200&h=150&fit=crop' },
      { vendor: electronics._id, name: 'Power Bank', description: '10000mAh portable power bank with fast charging', category: 'Accessories', price: 1299, unit: 'piece', quantity: 1, stock: 25, isVeg: true, tags: ['power-bank', 'charging'], images: ['https://images.unsplash.com/photo-1609594040201-17c6c0e37b9c?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1609594040201-17c6c0e37b9c?w=200&h=150&fit=crop' },
      { vendor: electronics._id, name: 'USB Cable', description: 'Type-C to USB cable, 2 meters, fast charging', category: 'Cables', price: 299, unit: 'piece', quantity: 1, stock: 50, isVeg: true, tags: ['usb-cable', 'charging'], images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=150&fit=crop' },
      { vendor: electronics._id, name: 'Bluetooth Speaker', description: 'Portable Bluetooth speaker with 360° sound', category: 'Audio', price: 1999, unit: 'piece', quantity: 1, stock: 20, isVeg: true, tags: ['speaker', 'bluetooth'], images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&h=150&fit=crop' },
      { vendor: electronics._id, name: 'Phone Case', description: 'Protective phone case with screen protector', category: 'Accessories', price: 499, unit: 'piece', quantity: 1, stock: 40, isVeg: true, tags: ['phone-case', 'protection'], images: ['https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=200&h=150&fit=crop' },
      { vendor: electronics._id, name: 'Memory Card', description: '64GB microSD memory card, Class 10', category: 'Storage', price: 899, unit: 'piece', quantity: 1, stock: 30, isVeg: true, tags: ['memory-card', 'storage'], images: ['https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=300&fit=crop'], thumbnail: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=200&h=150&fit=crop' }
    ];

    await Product.create([...groceryProducts, ...restaurantProducts, ...bakeryProducts, ...beverageProducts, ...pharmacyProducts, ...grocery2Products, ...fastfoodProducts, ...cafeProducts, ...icecreamProducts, ...electronicsProducts]);
    console.log('📦 Products seeded (9 grocery + 7 restaurant + 6 bakery + 6 beverage + 6 pharmacy + 6 grocery2 + 6 fastfood + 6 cafe + 6 icecream + 6 electronics)');

    // ── Coupons ────────────────────────────────────────
    await Coupon.create([
      { code: 'WELCOME50', description: 'Welcome offer — 50% off up to ₹100', type: 'percentage', value: 50, minOrderAmount: 99, maxDiscount: 100, usageLimit: 500, validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
      { code: 'FLAT30', description: 'Flat ₹30 off on orders above ₹199', type: 'flat', value: 30, minOrderAmount: 199, usageLimit: 200, validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      { code: 'FIRSTORDER', description: 'First order discount — ₹50 off on orders above ₹299', type: 'flat', value: 50, minOrderAmount: 299, usageLimit: 1000, validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
      { code: 'DIWALI20', description: 'Festival offer — 20% off up to ₹150', type: 'percentage', value: 20, minOrderAmount: 199, maxDiscount: 150, usageLimit: 300, validUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000) },
      { code: 'BULK10', description: 'Bulk order discount — 10% off on orders above ₹500', type: 'percentage', value: 10, minOrderAmount: 500, maxDiscount: 200, usageLimit: 150, validUntil: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000) },
      { code: 'STUDENT15', description: 'Student discount — 15% off on orders above ₹150', type: 'percentage', value: 15, minOrderAmount: 150, maxDiscount: 75, usageLimit: 400, validUntil: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) }
    ]);
    console.log('🏷️  Coupons created: WELCOME50, FLAT30, FIRSTORDER, DIWALI20, BULK10, STUDENT15');

    console.log('\n✅ Seeding complete!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('LOGIN CREDENTIALS:');
    console.log('  Admin:    admin@freshbasket.com    / admin123');
    console.log('  Support:  support@freshbasket.com  / admin123');
    console.log('  Ops:      ops@freshbasket.com      / admin123');
    console.log('  Vendor:   vendor@freshbasket.com   / vendor123');
    console.log('  Restaurant: restaurant@freshbasket.com / vendor123');
    console.log('  Bakery:   bakery@freshbasket.com   / vendor123');
    console.log('  Beverage: beverage@freshbasket.com / vendor123');
    console.log('  Pharmacy: pharmacy@freshbasket.com / vendor123');
    console.log('  Grocery2: grocery2@freshbasket.com / vendor123');
    console.log('  FastFood: fastfood@freshbasket.com / vendor123');
    console.log('  Cafe:     cafe@freshbasket.com     / vendor123');
    console.log('  IceCream: icecream@freshbasket.com / vendor123');
    console.log('  Electronics: electronics@freshbasket.com / vendor123');
    console.log('  Customer: customer@freshbasket.com / customer123');
    console.log('  Customer2: customer2@freshbasket.com / customer123');
    console.log('  Customer3: customer3@freshbasket.com / customer123');
    console.log('  Customer4: customer4@freshbasket.com / customer123');
    console.log('  Rider:    rider1@freshbasket.com   / rider123');
    console.log('  Rider2:   rider2@freshbasket.com   / rider123');
    console.log('  Rider3:   rider3@freshbasket.com   / rider123');
    console.log('  Rider4:   rider4@freshbasket.com   / rider123');
    console.log('  Rider5:   rider5@freshbasket.com   / rider123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder error:', err);
    process.exit(1);
  }
}

seed();
