const express = require('express');
const path = require('path');
const publicRoutes = require('./routes/public');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0'; // Tambah ini

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/images', express.static('images'));

// Set view engine to HTML
app.set('view engine', 'html');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/', publicRoutes);
app.use('/api', apiRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// 404 handler
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'API endpoint not found' });
  } else {
    res.status(404).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Page Not Found</title>
        <link rel="stylesheet" href="/styles.css">
      </head>
      <body>
        <header>
          <nav>
            <div class="container">
              <h1><a href="/">Simple Store</a></h1>
            </div>
          </nav>
        </header>
        <main class="container">
          <div style="text-align: center; padding: 4rem 0;">
            <h2>404 - Page Not Found</h2>
            <p>The page you are looking for does not exist.</p>
            <a href="/" class="btn">Go Home</a>
          </div>
        </main>
      </body>
      </html>
    `);
  }
});

// Update bagian listen
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server is running on:`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`🌐 Network: http://${getIPAddress()}:${PORT}`);
  console.log(`🔗 External: Use ngrok/cloudflare tunnel for public access`);
});

// Function untuk mendapatkan IP address
function getIPAddress() {
  const interfaces = require('os').networkInterfaces();
  for (const interfaceName in interfaces) {
    for (const interface of interfaces[interfaceName]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }
  return 'localhost';
}