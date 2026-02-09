require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const initDb = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

app.use(cors());
app.use(express.json());

let db;

// Initialize Database with Error Handling
async function startServer() {
  try {
    console.log('Sedang menginisialisasi database...');
    db = await initDb();
    console.log('Database berhasil dihubungkan.');

    // Seed default owner
    const owner = await db.get('SELECT * FROM users WHERE username = ?', ['owner']);
    if (!owner) {
      const hashedPw = bcrypt.hashSync('owner123', 10);
      await db.run('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['owner', hashedPw, 'owner']);
      console.log('Default owner created: owner / owner123');
    } else {
      console.log('Owner account already exists.');
    }

    app.listen(PORT, () => {
      console.log(`\x1b[32m%s\x1b[0m`, `>>> SERVER BERHASIL BERJALAN DI PORT ${PORT} <<<`);
    });
  } catch (err) {
    console.error('\x1b[31m%s\x1b[0m', '!!! GAGAL MENJALANKAN SERVER !!!');
    console.error(err);
    process.exit(1);
  }
}

startServer();

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  console.log(`Login attempt for: ${username}`);
  
  try {
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) {
      console.log('User not found in database');
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      console.log('Password does not match');
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    console.log('Login successful');
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, warehouse_id: user.warehouse_id }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, warehouse_id: user.warehouse_id } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// --- SETTINGS ---
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await db.get('SELECT * FROM settings WHERE id = 1');
    res.json(settings);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.post('/api/settings', authenticateToken, async (req, res) => {
  if (req.user.role !== 'owner') return res.sendStatus(403);
  const { app_name, logo_url, owner_phone, report_time, fonnte_token, target_group, auto_report_enabled } = req.body;
  await db.run('UPDATE settings SET app_name = ?, logo_url = ?, owner_phone = ?, report_time = ?, fonnte_token = ?, target_group = ?, auto_report_enabled = ? WHERE id = 1', 
    [app_name, logo_url, owner_phone, report_time, fonnte_token, target_group, auto_report_enabled ? 1 : 0]);
  res.json({ message: 'Pengaturan diperbarui' });
});

// --- WHATSAPP FONNTE API ---
app.post('/api/send-whatsapp', authenticateToken, async (req, res) => {
  const { message, target } = req.body;
  
  try {
    const settings = await db.get('SELECT * FROM settings WHERE id = 1');
    if (!settings.fonnte_token) {
      return res.status(400).json({ message: 'API Token Fonnte belum dikonfigurasi' });
    }

    const response = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        'Authorization': settings.fonnte_token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        target: target || settings.target_group || settings.owner_phone,
        message: message
      })
    });

    const data = await response.json();
    if (data.status) {
      res.json({ message: 'Pesan berhasil dikirim via Fonnte' });
    } else {
      res.status(500).json({ message: data.reason || 'Gagal mengirim pesan via Fonnte' });
    }
  } catch (err) {
    console.error('Fonnte Error:', err);
    res.status(500).json({ message: 'Terjadi kesalahan saat menghubungi server Fonnte' });
  }
});

// --- WAREHOUSE MGMT ---
app.get('/api/warehouses', authenticateToken, async (req, res) => {
  const warehouses = await db.all('SELECT * FROM warehouses');
  res.json(warehouses);
});

app.post('/api/warehouses', authenticateToken, async (req, res) => {
  if (req.user.role !== 'owner') return res.sendStatus(403);
  const { name, location } = req.body;
  const result = await db.run('INSERT INTO warehouses (name, location) VALUES (?, ?)', [name, location]);
  res.status(201).json({ id: result.lastID });
});

// --- USER MGMT ---
app.get('/api/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'owner') return res.sendStatus(403);
  const users = await db.all(`
    SELECT u.id, u.username, u.role, u.warehouse_id, w.name as warehouse_name 
    FROM users u 
    LEFT JOIN warehouses w ON u.warehouse_id = w.id
  `);
  res.json(users);
});

app.post('/api/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'owner') return res.sendStatus(403);
  const { username, password, role, warehouse_id } = req.body;
  const hashedPw = bcrypt.hashSync(password, 10);
  try {
    const result = await db.run('INSERT INTO users (username, password, role, warehouse_id) VALUES (?, ?, ?, ?)', 
      [username, hashedPw, role, warehouse_id]);
    res.status(201).json({ id: result.lastID });
  } catch (e) {
    res.status(400).json({ message: 'Username sudah digunakan' });
  }
});

app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  if (req.user.role !== 'owner') return res.sendStatus(403);
  await db.run('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ message: 'User dihapus' });
});

// --- PROFILE MGMT ---
app.post('/api/profile/update', authenticateToken, async (req, res) => {
  const { username, password } = req.body;
  const userId = req.user.id;

  console.log(`Mencoba memperbarui profil untuk User ID: ${userId}`);

  try {
    // Check if username is already taken by ANOTHER user
    const existingUser = await db.get('SELECT * FROM users WHERE username = ? AND id != ?', [username, userId]);
    if (existingUser) {
      return res.status(400).json({ message: 'Username sudah digunakan oleh orang lain' });
    }

    if (password) {
      const hashedPw = bcrypt.hashSync(password, 10);
      await db.run('UPDATE users SET username = ?, password = ? WHERE id = ?', [username, hashedPw, userId]);
      console.log('Username dan Password berhasil diperbarui');
    } else {
      await db.run('UPDATE users SET username = ? WHERE id = ?', [username, userId]);
      console.log('Username berhasil diperbarui');
    }
    
    res.json({ message: 'Profil berhasil diperbarui!' });
  } catch (e) {
    console.error('Error saat update profil:', e);
    res.status(500).json({ message: 'Gagal menyimpan perubahan ke database' });
  }
});

// --- PRODUCTS ---
app.get('/api/products', authenticateToken, async (req, res) => {
  let products;
  if (req.user.role === 'owner') {
    const warehouseId = req.query.warehouse_id;
    if (warehouseId) {
      products = await db.all('SELECT * FROM products WHERE warehouse_id = ?', [warehouseId]);
    } else {
      products = await db.all('SELECT p.*, w.name as warehouse_name FROM products p JOIN warehouses w ON p.warehouse_id = w.id');
    }
  } else {
    // Admin dan Employee hanya bisa melihat stok di gudang mereka sendiri
    products = await db.all('SELECT p.*, w.name as warehouse_name FROM products p JOIN warehouses w ON p.warehouse_id = w.id WHERE p.warehouse_id = ?', [req.user.warehouse_id]);
  }
  res.json(products);
});

app.post('/api/products', authenticateToken, async (req, res) => {
  if (req.user.role === 'employee') return res.status(403).json({ message: 'Akses ditolak' });
  
  const { id, name, category, unit, stock, price, min_stock, warehouse_id } = req.body;
  const targetWarehouse = req.user.role === 'owner' ? warehouse_id : req.user.warehouse_id;

  if (id) {
    await db.run('UPDATE products SET name = ?, category = ?, unit = ?, stock = ?, price = ?, min_stock = ?, warehouse_id = ? WHERE id = ?', 
      [name, category, unit, stock, price, min_stock, targetWarehouse, id]);
    res.json({ message: 'Produk diperbarui' });
  } else {
    const result = await db.run('INSERT INTO products (name, category, unit, stock, price, min_stock, warehouse_id) VALUES (?, ?, ?, ?, ?, ?, ?)', 
      [name, category, unit, stock, price, min_stock, targetWarehouse]);
    res.status(201).json({ id: result.lastID });
  }
});

app.delete('/api/products/all', authenticateToken, async (req, res) => {
  if (req.user.role !== 'owner') return res.sendStatus(403);
  try {
    // Hapus transaksi dulu baru produk untuk menghindari error Foreign Key
    await db.run('DELETE FROM transactions');
    await db.run('DELETE FROM products');
    res.json({ message: 'Semua data produk dan riwayat telah dibersihkan' });
  } catch (e) {
    console.error('Gagal menghapus semua produk:', e);
    res.status(500).json({ message: 'Gagal menghapus data dari database' });
  }
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  if (req.user.role === 'employee') return res.sendStatus(403);
  await db.run('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ message: 'Produk dihapus' });
});

// --- TRANSACTIONS ---
app.post('/api/transactions', authenticateToken, async (req, res) => {
  const { product_id, quantity, type, total_price } = req.body;
  
  const product = await db.get('SELECT * FROM products WHERE id = ?', [product_id]);
  if (!product) return res.status(404).json({ message: 'Produk tidak ditemukan' });

  if (req.user.role !== 'owner' && product.warehouse_id !== req.user.warehouse_id) {
    return res.status(403).json({ message: 'Bukan wilayah tugas Anda' });
  }

  let newStock = type === 'in' ? product.stock + quantity : product.stock - quantity;
  if (newStock < 0) return res.status(400).json({ message: 'Stok tidak mencukupi' });

  await db.run('UPDATE products SET stock = ? WHERE id = ?', [newStock, product_id]);
  await db.run('INSERT INTO transactions (product_id, warehouse_id, quantity, type, total_price) VALUES (?, ?, ?, ?, ?)', 
    [product_id, product.warehouse_id, quantity, type, total_price]);
  
  res.json({ message: 'Transaksi berhasil', newStock });
});

app.get('/api/sales', authenticateToken, async (req, res) => {
  let sales;
  const baseQuery = `
    SELECT t.*, p.name as product_name, p.unit as product_unit, w.name as warehouse_name 
    FROM transactions t 
    JOIN products p ON t.product_id = p.id 
    JOIN warehouses w ON t.warehouse_id = w.id
  `;

  if (req.user.role === 'owner') {
    const warehouseId = req.query.warehouse_id;
    if (warehouseId) {
      sales = await db.all(`${baseQuery} WHERE t.warehouse_id = ? ORDER BY t.created_at DESC`, [warehouseId]);
    } else {
      sales = await db.all(`${baseQuery} ORDER BY t.created_at DESC`);
    }
  } else {
    // Admin dan Employee hanya bisa melihat riwayat di gudang mereka sendiri
    sales = await db.all(`${baseQuery} WHERE t.warehouse_id = ? ORDER BY t.created_at DESC`, [req.user.warehouse_id]);
  }
  res.json(sales);
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}
