const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

// Helper functions
const readJSONFile = async (filename) => {
  try {
    const data = await fs.readFile(path.join(__dirname, '../data', filename), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const writeJSONFile = async (filename, data) => {
  try {
    await fs.writeFile(
      path.join(__dirname, '../data', filename),
      JSON.stringify(data, null, 2)
    );
    return true;
  } catch (error) {
    return false;
  }
};

// Products API
router.get('/products', async (req, res) => {
  try {
    const products = await readJSONFile('products.json');
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const products = await readJSONFile('products.json');
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

router.post('/products', async (req, res) => {
  try {
    const products = await readJSONFile('products.json');
    const newProduct = {
      id: Math.max(...products.map(p => p.id), 0) + 1,
      ...req.body,
      createdAt: new Date().toISOString()
    };
    
    products.push(newProduct);
    await writeJSONFile('products.json', products);
    
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Users API
router.get('/users', async (req, res) => {
  try {
    const users = await readJSONFile('users.json');
    // Remove passwords from response
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPasswords);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const users = await readJSONFile('users.json');
    const user = users.find(u => u.id === parseInt(req.params.id));
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Orders API
router.get('/orders', async (req, res) => {
  try {
    const orders = await readJSONFile('orders.json');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const orders = await readJSONFile('orders.json');
    const order = orders.find(o => o.id === parseInt(req.params.id));
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const orders = await readJSONFile('orders.json');
    const products = await readJSONFile('products.json');
    
    // Calculate total and validate products
    let total = 0;
    for (const item of req.body.products) {
      const product = products.find(p => p.id === item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      total += product.price * item.quantity;
    }
    
    const newOrder = {
      id: Math.max(...orders.map(o => o.id), 0) + 1,
      userId: req.body.userId,
      products: req.body.products,
      total: total,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    orders.push(newOrder);
    await writeJSONFile('orders.json', orders);
    
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

module.exports = router;

