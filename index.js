require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const Product = require('./models/Product');
const Order = require('./models/Order');

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, { })
  .then(()=> console.log('Mongo connected'))
  .catch(err => console.error(err));

// Routes
app.get('/api/products', async (req, res) => {
  const products = await Product.find().sort({createdAt: -1});
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const { name, price, stock, category } = req.body;
  const p = new Product({ name, price, stock, category });
  await p.save();
  res.status(201).json(p);
});

// Create order and reduce stock atomically per item
app.post('/api/orders', async (req, res) => {
  const { items } = req.body; // items: [{ productId, qty }]
  if (!items || !items.length) return res.status(400).json({ error: 'No items' });

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    let totalAmount = 0;
    for (const it of items) {
      const prod = await Product.findOne({ _id: it.productId }).session(session);
      if (!prod) throw new Error('Product not found: ' + it.productId);
      if (prod.stock < it.qty) throw new Error(`Insufficient stock for ${prod.name}`);
      prod.stock -= it.qty;
      await prod.save({ session });
      totalAmount += prod.price * it.qty;
    }

    const order = new Order({ items, totalAmount, status: 'PLACED' });
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();
    res.status(201).json(order);
  } catch (err) {
    await session.abortTransaction().catch(()=>{});
    session.endSession();
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/orders', async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

app.get('/api/orders/:id', async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.listen(PORT, ()=> console.log('Server running on', PORT));
