# Inventory Server

Backend for Inventory & Order Management.

## Setup
1. cd server
2. npm install
3. Edit .env if needed (MONGO_URI)
4. node seed.js  # optional: seed sample products
5. npm run dev

APIs:
- GET /api/products
- POST /api/products
- POST /api/orders
- GET /api/orders
- GET /api/orders/:id
