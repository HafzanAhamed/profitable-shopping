const path = require('path');
const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/profitable-shopping';
const CLIENT_ORIGINS = process.env.CLIENT_ORIGINS
  ? process.env.CLIENT_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:5173'];
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const ADMIN_CODE = process.env.ADMIN_CODE || 'let-admins-in';
const PAYHERE_MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID || '';
const PAYHERE_MERCHANT_SECRET = process.env.PAYHERE_MERCHANT_SECRET || '';
const PAYHERE_CURRENCY = process.env.PAYHERE_CURRENCY || 'LKR';
const PAYHERE_RETURN_URL = process.env.PAYHERE_RETURN_URL || 'http://localhost:5173/checkout';
const PAYHERE_CANCEL_URL = process.env.PAYHERE_CANCEL_URL || 'http://localhost:5173/checkout';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const PAYHERE_NOTIFY_URL = process.env.PAYHERE_NOTIFY_URL || `${BASE_URL}/api/payhere/notify`;

app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, 'uploads');
const slipDir = path.join(uploadDir, 'slips');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
if (!fs.existsSync(slipDir)) {
  fs.mkdirSync(slipDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

const safeUnlink = (filePath) => {
  if (!filePath) return;
  try {
    fs.unlinkSync(filePath);
  } catch {
    /* ignore missing files */
  }
};

const toUploadPath = (urlPath) => {
  if (!urlPath) return null;
  const fileName = path.basename(urlPath);
  if (!fileName) return null;
  return path.join(uploadDir, fileName);
};

const toSlipPath = (urlPath) => {
  if (!urlPath) return null;
  const fileName = path.basename(urlPath);
  if (!fileName) return null;
  return path.join(slipDir, fileName);
};

mongoose
  .connect(MONGO_URI, { autoIndex: true })
  .then(() => console.log('Mongo connected'))
  .catch((err) => console.error('Mongo connection error', err));

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    category: {
      type: String,
      enum: ['clothing', 'watch'],
      default: 'clothing',
    },
    offerText: String,
    overlayText: String,
    overlayPosition: {
      type: String,
      enum: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
      default: 'top-left',
    },
    photos: [
      {
        imageUrl: { type: String, required: true },
        sizes: [{ type: String }],
      },
    ],
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true },
    items: [
      {
        productId: String,
        title: String,
        price: Number,
        qty: Number,
        size: String,
        category: String,
      },
    ],
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      district: String,
      email: String,
    },
    subtotal: Number,
    taxTotal: Number,
    total: Number,
    paymentSlipUrl: String,
    paymentMethod: { type: String, enum: ['bank_transfer', 'card'], default: 'bank_transfer' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    paymentProvider: String,
    paymentId: String,
    paymentDetails: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    password: { type: String },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  },
  { timestamps: true }
);
const User = mongoose.model('User', userSchema);
const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);
const Review = mongoose.model('Review', reviewSchema);
const chatMessageSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    from: { type: String, enum: ['customer', 'admin'], required: true },
    text: { type: String, required: true },
    customerName: String,
  },
  { timestamps: true }
);
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
const supportSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    orderId: String,
    message: { type: String, required: true },
  },
  { timestamps: true }
);
const SupportMessage = mongoose.model('SupportMessage', supportSchema);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});
const slipStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, slipDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});
const upload = multer({ storage });
const slipUpload = multer({ storage: slipStorage });

const productStreams = new Set();
const broadcastProduct = (product) => {
  const payload = `data: ${JSON.stringify(product)}\n\n`;
  productStreams.forEach((res) => res.write(payload));
};

const createToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
const md5 = (value) => crypto.createHash('md5').update(value).digest('hex').toUpperCase();
const getTaxRate = (category) => (category === 'watch' ? 0.1 : 0.05);

const buildPayHereHash = ({ orderId, amount, currency }) => {
  if (!PAYHERE_MERCHANT_ID || !PAYHERE_MERCHANT_SECRET) return '';
  const secretHash = md5(PAYHERE_MERCHANT_SECRET);
  const raw = `${PAYHERE_MERCHANT_ID}${orderId}${amount}${currency}${secretHash}`;
  return md5(raw);
};

const requireAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authorization required' });
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/products', async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

app.get('/api/orders', requireAuth, requireAdmin, async (_req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

app.get('/api/stream/products', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders?.();
  res.write('event: ping\ndata: {"ok":true}\n\n');
  productStreams.add(res);
  req.on('close', () => {
    productStreams.delete(res);
    res.end();
  });
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { loginId, password } = req.body;
    if (!loginId || !password) {
      return res.status(400).json({ message: 'Email/phone and password are required' });
    }
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@local';
    const adminPassword = process.env.ADMIN_PASSWORD || ADMIN_CODE || '';

    let adminUser = await User.findOne({
      role: 'admin',
      $or: [{ email: loginId }, { phone: loginId }],
    });

    if (!adminUser && loginId === adminEmail && adminPassword && password === adminPassword) {
      const hashed = await bcrypt.hash(adminPassword, 10);
      adminUser = await User.create({
        name: 'Admin',
        email: adminEmail,
        password: hashed,
        role: 'admin',
      });
    }

    if (!adminUser || !adminUser.password) {
      return res.status(401).json({ message: 'Invalid email/phone or password' });
    }
    const ok = await bcrypt.compare(password, adminUser.password);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid email/phone or password' });
    }
    const token = createToken({
      role: 'admin',
      name: adminUser.name,
      email: adminUser.email,
      id: adminUser._id,
    });
    res.json({ token, user: { name: adminUser.name, role: 'admin', email: adminUser.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to login' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, address, password } = req.body;
    if (!name || !email || !phone || !address || !password) {
      return res.status(400).json({ message: 'Name, email, phone, address, and password are required' });
    }
    const existing = await User.findOne({ role: 'customer', $or: [{ email }, { phone }] });
    if (existing) {
      return res.status(409).json({ message: 'This account is already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      phone,
      address,
      password: hashed,
      role: 'customer',
    });
    res.status(201).json({
      user: {
        name: user.name,
        role: user.role,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to register user' });
  }
});

app.post('/api/auth/customer-login', async (req, res) => {
  try {
    const { loginId, password } = req.body;
    if (!loginId || !password) {
      return res.status(400).json({ message: 'Email/phone and password are required' });
    }
    const user = await User.findOne({
      role: 'customer',
      $or: [{ email: loginId }, { phone: loginId }],
    });
    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid email/phone or password' });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid email/phone or password' });
    }
    res.json({
      user: {
        name: user.name,
        role: user.role,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to login' });
  }
});

app.post('/api/payhere/checkout', async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'orderId is required' });
    if (!PAYHERE_MERCHANT_ID || !PAYHERE_MERCHANT_SECRET) {
      return res.status(500).json({ message: 'PayHere credentials are not configured' });
    }
    const order = await Order.findOne({ orderId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const amount = Number(order.total || 0).toFixed(2);
    const currency = PAYHERE_CURRENCY;
    const nameParts = (order.customer?.name || '').trim().split(' ');
    const firstName = nameParts.shift() || 'Customer';
    const lastName = nameParts.join(' ') || 'Customer';

    const payload = {
      merchant_id: PAYHERE_MERCHANT_ID,
      return_url: PAYHERE_RETURN_URL,
      cancel_url: PAYHERE_CANCEL_URL,
      notify_url: PAYHERE_NOTIFY_URL,
      order_id: orderId,
      items: `Order ${orderId}`,
      currency,
      amount,
      first_name: firstName,
      last_name: lastName,
      email: order.customer?.email || 'customer@example.com',
      phone: order.customer?.phone || '',
      address: order.customer?.address || '',
      city: order.customer?.district || '',
      country: 'Sri Lanka',
      hash: buildPayHereHash({ orderId, amount, currency }),
    };

    await Order.updateOne(
      { orderId },
      { paymentMethod: 'card', paymentProvider: 'payhere', paymentStatus: 'pending' }
    );

    res.json({ action: 'https://sandbox.payhere.lk/pay/checkout', payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to create PayHere payment' });
  }
});

app.post('/api/payhere/notify', async (req, res) => {
  try {
    const {
      merchant_id,
      order_id,
      payment_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
    } = req.body;

    const localSig = md5(
      `${merchant_id}${order_id}${payhere_amount}${payhere_currency}${status_code}${md5(
        PAYHERE_MERCHANT_SECRET
      )}`
    );

    if (localSig !== (md5sig || '').toUpperCase()) {
      return res.status(400).send('Invalid signature');
    }

    const status = Number(status_code) === 2 ? 'paid' : 'failed';
    await Order.updateOne(
      { orderId: order_id },
      {
        paymentStatus: status,
        paymentMethod: 'card',
        paymentProvider: 'payhere',
        paymentId: payment_id,
        paymentDetails: req.body,
      }
    );

    res.json({ ok: true });
  } catch (err) {
    console.error('PayHere notify error', err);
    res.status(500).json({ message: 'Unable to process payment notification' });
  }
});

// Allow generous number of images; adjust max count as needed.
app.post('/api/products', requireAuth, requireAdmin, upload.array('images', 30), async (req, res) => {
  try {
    const { title, price, description, offerText, overlayText, overlayPosition, photoMeta, category } = req.body;
    if (!req.files || !req.files.length) return res.status(400).json({ message: 'At least one image is required' });
    if (!title || !price) return res.status(400).json({ message: 'Title and price are required' });
    const cat = category || 'clothing';
    if (!['clothing', 'watch'].includes(cat)) {
      return res.status(400).json({ message: 'Category must be clothing or watch' });
    }

    let meta = [];
    if (photoMeta) {
      try {
        meta = JSON.parse(photoMeta);
      } catch (err) {
        return res.status(400).json({ message: 'Invalid photo metadata' });
      }
    }

    const photos = req.files.map((file, index) => {
      const sizes = meta[index]?.sizes || [];
      return {
        imageUrl: `/uploads/${file.filename}`,
        sizes,
      };
    });

    const product = await Product.create({
      title,
      price: Number(price),
      description,
      offerText,
      overlayText,
      overlayPosition,
      category: cat,
      photos,
    });

    broadcastProduct(product);
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to save product' });
  }
});

app.delete('/api/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    product.photos?.forEach((photo) => safeUnlink(toUploadPath(photo.imageUrl)));
    await Product.deleteOne({ _id: id });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to delete product' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { items, customer, paymentMethod } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: 'At least one item is required' });
    }
    if (!customer?.name || !customer?.phone || !customer?.address) {
      return res.status(400).json({ message: 'Customer details are required' });
    }
    if (paymentMethod && !['bank_transfer', 'card'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }

    const subtotal = items.reduce((sum, item) => sum + (item.price || 0) * (item.qty || 1), 0);
    const taxTotal = items.reduce((sum, item) => {
      const rate = getTaxRate(item.category);
      return sum + (item.price || 0) * (item.qty || 1) * rate;
    }, 0);
    const total = subtotal + taxTotal;
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

    const order = await Order.create({
      orderId,
      items,
      customer,
      subtotal,
      taxTotal,
      total,
      paymentMethod: paymentMethod || 'bank_transfer',
      paymentStatus: 'pending',
    });

    const bank = {
      accountName: process.env.BANK_ACCOUNT_NAME || 'Profitable Shopping',
      accountNumber: process.env.BANK_ACCOUNT_NUMBER || '0000000000',
      bankName: process.env.BANK_NAME || 'Your Bank',
      instructions:
        process.env.BANK_INSTRUCTIONS ||
        'Transfer the total to this account and upload the payment slip here.',
    };

    res.status(201).json({ orderId, subtotal, taxTotal, total, bank, order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to create order' });
  }
});

app.post('/api/orders/:orderId/slip', slipUpload.single('slip'), async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!req.file) return res.status(400).json({ message: 'Payment slip required' });
    const order = await Order.findOneAndUpdate(
      { orderId },
      { paymentSlipUrl: `/uploads/slips/${req.file.filename}` },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Slip received', order, slipUrl: order.paymentSlipUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to upload slip' });
  }
});

app.delete('/api/orders/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    safeUnlink(toSlipPath(order.paymentSlipUrl));
    await Order.deleteOne({ _id: id });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to delete order' });
  }
});

app.get('/api/reviews', async (req, res) => {
  try {
    const { productId, limit = 20 } = req.query;
    const query = productId ? { productId } : {};
    const reviews = await Review.find(query).sort({ createdAt: -1 }).limit(Number(limit));
    res.json(reviews);
  } catch (err) {
    console.error('Failed to load reviews', err);
    res.status(500).json({ message: 'Unable to load reviews' });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const { productId, name, rating = 5, comment } = req.body;
    if (!productId || !name || !comment) {
      return res.status(400).json({ message: 'productId, name and comment are required' });
    }
    const review = await Review.create({
      productId,
      name,
      rating: Number(rating) || 5,
      comment,
    });
    res.status(201).json(review);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to save review' });
  }
});

app.post('/api/support', async (req, res) => {
  try {
    const { name, email, orderId, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'name, email and message are required' });
    }
    const ticket = await SupportMessage.create({
      name,
      email,
      orderId,
      message,
    });
    res.status(201).json({ message: 'Support request received', ticketId: ticket._id });
  } catch (err) {
    console.error('Support request failed', err);
    res.status(500).json({ message: 'Unable to submit support request' });
  }
});

app.get('/api/chat/messages/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const messages = await ChatMessage.find({ sessionId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error('Chat fetch error', err);
    res.status(500).json({ message: 'Unable to load chat messages' });
  }
});

app.post('/api/chat/messages', async (req, res) => {
  try {
    const { sessionId, text, customerName } = req.body;
    if (!sessionId || !text) {
      return res.status(400).json({ message: 'sessionId and text are required' });
    }
    const message = await ChatMessage.create({
      sessionId,
      text,
      from: 'customer',
      customerName: customerName || 'Customer',
    });
    res.status(201).json(message);
  } catch (err) {
    console.error('Chat send error', err);
    res.status(500).json({ message: 'Unable to send message' });
  }
});

app.post('/api/chat/admin/messages', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { sessionId, text } = req.body;
    if (!sessionId || !text) {
      return res.status(400).json({ message: 'sessionId and text are required' });
    }
    const message = await ChatMessage.create({
      sessionId,
      text,
      from: 'admin',
    });
    res.status(201).json(message);
  } catch (err) {
    console.error('Admin chat send error', err);
    res.status(500).json({ message: 'Unable to send admin message' });
  }
});

app.get('/api/chat/sessions', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const all = await ChatMessage.find().sort({ createdAt: -1 }).limit(200);
    const seen = new Set();
    const sessions = [];
    all.forEach((msg) => {
      if (seen.has(msg.sessionId)) return;
      seen.add(msg.sessionId);
      sessions.push({
        sessionId: msg.sessionId,
        lastMessage: msg.text,
        customerName: msg.customerName || 'Customer',
        updatedAt: msg.createdAt,
      });
    });
    res.json(sessions);
  } catch (err) {
    console.error('Chat sessions error', err);
    res.status(500).json({ message: 'Unable to load chat sessions' });
  }
});

app.delete('/api/chat/sessions/:sessionId', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId) return res.status(400).json({ message: 'sessionId is required' });
    const result = await ChatMessage.deleteMany({ sessionId });
    res.json({ ok: true, deleted: result.deletedCount || 0 });
  } catch (err) {
    console.error('Chat delete error', err);
    res.status(500).json({ message: 'Unable to delete chat session' });
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`API running on ${PORT}`);
});
