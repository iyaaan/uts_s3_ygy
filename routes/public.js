const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

// Helper function to read JSON files
const readJSONFile = async (filename) => {
  try {
    const data = await fs.readFile(path.join(__dirname, '../data', filename), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper function to render HTML with layout
const renderWithLayout = (content) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Simple Store</title>
        <link rel="stylesheet" href="/styles.css">
    </head>
    <body>
        <header>
            <nav>
                <div class="container">
                    <h1><a href="/">Simple Store</a></h1>
                    <ul>
                        <li><a href="/">Home</a></li>
                        <li><a href="/api/products" target="_blank">API Products</a></li>
                    </ul>
                </div>
            </nav>
        </header>
        
        <main class="container">
            ${content}
        </main>
        
        <footer>
            <div class="container">
                <p>&copy; 2024 Simple Store. All rights reserved.</p>
            </div>
        </footer>
    </body>
    </html>
  `;
};

// Home page
router.get('/', async (req, res) => {
  try {
    const products = await readJSONFile('products.json');
    
    const productsHTML = products.map(product => `
      <div class="product-card">
        <h3><a href="/product/${product.id}">${product.name}</a></h3>
        <p class="price">$${product.price}</p>
        <p class="description">${product.description}</p>
        <p class="stock">Stock: ${product.stock}</p>
        <div class="links">
          <a href="/product/${product.id}" class="btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            View Details
          </a>
          <a href="/api/products/${product.id}" class="btn btn-secondary" target="_blank">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14,2 14,8 20,8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10,9 9,9 8,9"></polyline>
            </svg>
            API
          </a>
        </div>
      </div>
    `).join('');
    
    const content = `
      <section class="hero">
        <h2>Welcome to Modern Store</h2>
        <p>Discover amazing products with the best quality and prices. Shop with confidence and style.</p>
        <a href="#products" class="btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          Start Shopping
        </a>
      </section>
      
      <section id="products">
        <h2 style="text-align: center; margin-bottom: 2rem; font-size: 2.5rem; font-weight: 700; background: linear-gradient(135deg, var(--primary), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
          Featured Products
        </h2>
        <div class="products-grid">
          ${productsHTML}
        </div>
      </section>
    `;
    
    res.send(renderWithLayout(content));
  } catch (error) {
    res.status(500).send(renderWithLayout('<h2>Error loading products</h2>'));
  }
});

// Product detail page
router.get('/product/:id', async (req, res) => {
  try {
    const products = await readJSONFile('products.json');
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
      return res.status(404).send(renderWithLayout(`
        <h2>Product Not Found</h2>
        <p>The product you are looking for does not exist.</p>
        <a href="/" class="btn">Back to Products</a>
      `));
    }
    
    const content = `
      <div class="product-detail">
        <h2>${product.name}</h2>
        <p class="price">$${product.price}</p>
        <p class="category">Category: ${product.category}</p>
        <p class="description">${product.description}</p>
        <p class="stock">Available: ${product.stock} units</p>
        
        <div class="actions">
          <a href="/" class="btn">Back to Products</a>
          <a href="/api/products/${product.id}" class="btn btn-secondary" target="_blank">View API Response</a>
        </div>
      </div>
    `;
    
    res.send(renderWithLayout(content));
  } catch (error) {
    res.status(500).send(renderWithLayout('<h2>Error loading product</h2>'));
  }
});

// Order page
router.get('/order/:id', async (req, res) => {
  try {
    const orders = await readJSONFile('orders.json');
    const products = await readJSONFile('products.json');
    
    const order = orders.find(o => o.id === parseInt(req.params.id));
    
    if (!order) {
      return res.status(404).send(renderWithLayout(`
        <h2>Order Not Found</h2>
        <p>The order you are looking for does not exist.</p>
        <a href="/" class="btn">Back to Home</a>
      `));
    }
    
    // Enrich order with product details
    const enrichedOrder = {
      ...order,
      products: order.products.map(item => {
        const product = products.find(p => p.id === item.productId);
        return {
          ...item,
          product: product || { name: 'Unknown Product', price: 0 }
        };
      })
    };
    
    const orderProductsHTML = enrichedOrder.products.map(item => `
      <div class="order-item">
        <h4>${item.product.name}</h4>
        <p>Quantity: ${item.quantity}</p>
        <p>Price: $${item.product.price}</p>
        <p>Subtotal: $${(item.product.price * item.quantity).toFixed(2)}</p>
      </div>
    `).join('');
    
    const content = `
      <h2>Order #${enrichedOrder.id}</h2>
      <div class="order-detail">
        <p><strong>Status:</strong> ${enrichedOrder.status}</p>
        <p><strong>Total:</strong> $${enrichedOrder.total}</p>
        <p><strong>Date:</strong> ${new Date(enrichedOrder.createdAt).toLocaleDateString()}</p>
        
        <h3>Products:</h3>
        <div class="order-products">
          ${orderProductsHTML}
        </div>
        
        <a href="/" class="btn">Back to Home</a>
      </div>
    `;
    
    res.send(renderWithLayout(content));
  } catch (error) {
    res.status(500).send(renderWithLayout('<h2>Error loading order</h2>'));
  }
});

module.exports = router;