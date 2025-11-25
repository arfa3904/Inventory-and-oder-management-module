// run with `node seed.js` after installing deps
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect(process.env.MONGO_URI).then(async ()=>{
  await Product.deleteMany({});
  await Product.create([
    { name: 'USB Cable', price: 199, stock: 25, category: 'Accessories' },
    { name: 'Wireless Mouse', price: 799, stock: 8, category: 'Peripherals' },
    { name: 'Keyboard', price: 1299, stock: 3, category: 'Peripherals' }
  ]);
  console.log('Seeded');
  process.exit(0);
}).catch(err=>{ console.error(err); process.exit(1); });
