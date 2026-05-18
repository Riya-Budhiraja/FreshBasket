# 🧺 FreshBasket — Full-Stack Food & Grocery Delivery App

> A complete food & grocery delivery platform built with Node.js, Express, MongoDB, EJS, and Razorpay.
> Designed as a 3rd Year Engineering Project.

---

## 🏗️ Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Backend      | Node.js + Express.js                    |
| Database     | MongoDB + Mongoose ODM                  |
| Templating   | EJS + express-ejs-layouts               |
| Auth         | Passport.js (Local Strategy) + bcryptjs |
| Sessions     | express-session + connect-mongo         |
| File Uploads | Multer                                  |
| Payments     | Razorpay                                |
| Styling      | Custom CSS (Syne + DM Sans fonts)       |

---

## 👥 User Roles

| Role          | Features                                                                 |
|---------------|--------------------------------------------------------------------------|
| **Customer**  | Browse stores, search products, cart, wishlist, checkout, order tracking |
| **Vendor**    | Dashboard, manage products, handle orders, store settings                |
| **Delivery**  | Accept/complete deliveries, toggle availability, history                 |
| **Admin**     | Approve vendors, manage users, view all orders, coupons                  |

---

## 🌟 Key Features

- 🔐 **Role-based authentication** (Passport.js)
- 🛒 **Session-based cart** with single-vendor enforcement
- ❤️ **Wishlist** (toggle, persist per user)
- 📦 **Order lifecycle**: placed → confirmed → preparing → ready → picked_up → delivered
- 📍 **Live order tracking** (auto-polling every 15 seconds)
- 🏷️ **Coupon system** (% and flat discounts, min order, expiry)
- 💳 **Razorpay payment integration**
- 🔍 **Full-text product search** with autocomplete suggestions
- 📸 **Product image uploads** (Multer)
- 🏪 **Multi-vendor marketplace** with category filters
- 📊 **Admin revenue chart** (vanilla Canvas)
- 📱 **Fully responsive** design

---

## 🚀 Setup Instructions

### 1. Prerequisites

- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Git

### 2. Clone & Install

```bash
# Navigate to project folder
cd freshbasket

# Install dependencies
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/freshbasket
SESSION_SECRET=your_super_secret_key_here
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxx
```

> 💡 For Razorpay: Sign up at [razorpay.com](https://razorpay.com), go to Dashboard → Settings → API Keys → Generate Test Keys

### 4. Seed the Database

```bash
node seed.js
```

This creates sample users, stores, products, and coupons.

### 5. Start the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Visit: **http://localhost:3000**

---

## 🔑 Default Login Credentials (after seeding)

| Role         | Email                          | Password     |
|--------------|--------------------------------|--------------|
| Admin        | admin@freshbasket.com          | admin123     |
| Vendor       | vendor@freshbasket.com         | vendor123    |
| Restaurant   | restaurant@freshbasket.com     | vendor123    |
| Customer     | customer@freshbasket.com       | customer123  |
| Delivery     | rider1@freshbasket.com         | rider123     |

---

## 📁 Project Structure

```
freshbasket/
├── app.js                  # Entry point
├── seed.js                 # Database seeder
├── .env.example            # Environment template
├── config/
│   └── passport.js         # Auth config
├── middleware/
│   ├── auth.js             # Role guards
│   └── upload.js           # Multer config
├── models/
│   ├── User.js             # Customer/Vendor/Delivery/Admin
│   ├── Product.js
│   ├── Order.js
│   ├── Wishlist.js
│   ├── Category.js
│   └── Coupon.js
├── routes/
│   ├── index.js            # Public pages
│   ├── auth.js             # Login/Register
│   ├── customer.js         # Customer dashboard
│   ├── vendor.js           # Vendor panel
│   ├── admin.js            # Admin panel
│   ├── delivery.js         # Delivery partner
│   └── api.js              # AJAX endpoints
├── views/
│   ├── layouts/            # main / auth / vendor / admin / delivery
│   ├── auth/               # login.ejs, register.ejs
│   ├── customer/           # dashboard, orders, cart, checkout, wishlist…
│   ├── vendor/             # dashboard, products, orders, settings…
│   ├── admin/              # dashboard, vendors, users, coupons…
│   ├── delivery/           # dashboard, history
│   ├── index.ejs           # Homepage
│   ├── store.ejs           # Individual store
│   ├── stores.ejs          # All stores
│   └── search.ejs          # Search results
└── public/
    ├── css/
    │   ├── style.css       # Main styles
    │   └── dashboard.css   # Dashboard styles
    ├── js/
    │   ├── main.js         # Frontend JS
    │   └── dashboard.js    # Dashboard JS
    └── images/
```

---

## 🗺️ API Endpoints (AJAX)

| Method | Endpoint                    | Description                  |
|--------|-----------------------------|------------------------------|
| GET    | `/api/order/:id/status`     | Live order tracking          |
| POST   | `/api/coupon/validate`      | Validate & calculate coupon  |
| POST   | `/api/wishlist/toggle`      | Toggle wishlist item         |
| GET    | `/api/search/suggestions`   | Search autocomplete          |
| POST   | `/api/payment/create-order` | Razorpay order init          |
| GET    | `/api/product/:id`          | Quick product view           |

---

## 🎨 Design Highlights

- **Fonts**: Syne (headings) + DM Sans (body)
- **Colors**: Saffron `#FF6B35` + Forest Green `#1a7a4a`
- **Animations**: Floating hero cards, pulse on active tracking step, toast notifications
- **Layout**: CSS Grid, sticky sidebar/navbar, responsive breakpoints

---

## 📝 3rd Year Project Notes

This project demonstrates:
1. **MVC Architecture** with Express.js
2. **Mongoose ODM** — schema design, relationships, pre-save hooks
3. **Authentication & Authorization** — Passport.js, session management, role guards
4. **REST API design** — AJAX endpoints for cart, wishlist, search
5. **Payment Gateway integration** — Razorpay
6. **File upload handling** — Multer middleware
7. **Real-time features** — order status polling
8. **Full CRUD** — products, orders, users, coupons, addresses

---

## 👨‍💻 Author

Built with ❤️ as a 3rd Year B.Tech / BCA / MCA Project.
