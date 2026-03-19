const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.static('public')); // Serve static files from 'public' folder
app.use(express.json()); // Parse JSON bodies

// Mock Database of Products
const products = [
  { id: 1, name: "Premium Wireless Headphones", price: 299.99, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80" },
  { id: 2, name: "Mechanical Gaming Keyboard", price: 149.50, image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80" },
  { id: 3, name: "Ergonomic Office Chair", price: 399.00, image: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=500&q=80" },
  { id: 4, name: "4K Ultra HD Monitor", price: 450.00, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80" }
];

// Routes

// 1. Get Products API
app.get('/products', (req, res) => {
  res.json(products);
});

// 2. Place Order API
app.post('/order', (req, res) => {
  const { cartItems, total } = req.body;
  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }
  
  // Here we would typically save to a database. For now, we simulate success.
  console.log(`Received order with ${cartItems.length} items. Total: $${total}`);
  
  res.status(200).json({ 
    message: "Order placed successfully!", 
    orderId: Math.floor(Math.random() * 1000000) 
  });
});

// Serve frontend routing (catch-all for simple SPA or direct files)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
