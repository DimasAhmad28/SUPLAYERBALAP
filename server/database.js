const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

async function initDb() {
  const db = await open({
    filename: process.env.DB_PATH ? process.env.DB_PATH : path.join(__dirname, 'inventory.db'),
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.get('PRAGMA foreign_keys = ON');

  // Create tables one by one to ensure they exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      app_name TEXT DEFAULT 'StokKu',
      logo_url TEXT DEFAULT '',
      owner_phone TEXT DEFAULT '',
      report_time TEXT DEFAULT '17:00',
      fonnte_token TEXT DEFAULT '',
      target_group TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS warehouses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      location TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('owner', 'admin', 'employee')) NOT NULL,
      warehouse_id INTEGER,
      FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT,
      unit TEXT DEFAULT 'pcs',
      stock INTEGER DEFAULT 0,
      price INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      warehouse_id INTEGER NOT NULL,
      FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      warehouse_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      type TEXT CHECK(type IN ('in', 'out')),
      total_price INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
    );
  `);

  // --- AUTO MIGRATION: Add missing columns if they don't exist ---
  const tableInfo = await db.all("PRAGMA table_info(products)");
  const hasUnit = tableInfo.some(col => col.name === 'unit');
  const hasWarehouseId = tableInfo.some(col => col.name === 'warehouse_id');

  if (!hasUnit) {
    try { await db.exec("ALTER TABLE products ADD COLUMN unit TEXT DEFAULT 'pcs'"); } catch(e) {}
  }
  
  // If warehouse_id is missing, we need to add it. 
  // Note: Existing products might need a default warehouse.
  if (!hasWarehouseId) {
    try { 
      // Ensure at least one warehouse exists first
      let warehouse = await db.get('SELECT id FROM warehouses LIMIT 1');
      if (!warehouse) {
        const res = await db.run('INSERT INTO warehouses (name, location) VALUES (?, ?)', ['Gudang Utama', 'Pusat']);
        warehouse = { id: res.lastID };
      }
      await db.exec(`ALTER TABLE products ADD COLUMN warehouse_id INTEGER DEFAULT ${warehouse.id}`); 
    } catch(e) {}
  }

  // Check users table for warehouse_id
  const userInfo = await db.all("PRAGMA table_info(users)");
  if (!userInfo.some(col => col.name === 'warehouse_id')) {
    try { await db.exec("ALTER TABLE users ADD COLUMN warehouse_id INTEGER"); } catch(e) {}
  }

  // Check settings table for new columns
  const settingsInfo = await db.all("PRAGMA table_info(settings)");
  if (!settingsInfo.some(col => col.name === 'owner_phone')) {
    try { await db.exec("ALTER TABLE settings ADD COLUMN owner_phone TEXT DEFAULT ''"); } catch(e) {}
  }
  if (!settingsInfo.some(col => col.name === 'report_time')) {
    try { await db.exec("ALTER TABLE settings ADD COLUMN report_time TEXT DEFAULT '17:00'"); } catch(e) {}
  }
  if (!settingsInfo.some(col => col.name === 'fonnte_token')) {
    try { await db.exec("ALTER TABLE settings ADD COLUMN fonnte_token TEXT DEFAULT ''"); } catch(e) {}
  }
  if (!settingsInfo.some(col => col.name === 'target_group')) {
    try { await db.exec("ALTER TABLE settings ADD COLUMN target_group TEXT DEFAULT ''"); } catch(e) {}
  }
  if (!settingsInfo.some(col => col.name === 'auto_report_enabled')) {
    try { await db.exec("ALTER TABLE settings ADD COLUMN auto_report_enabled INTEGER DEFAULT 1"); } catch(e) {}
  }

  // Check transactions table for warehouse_id
  const transInfo = await db.all("PRAGMA table_info(transactions)");
  if (!transInfo.some(col => col.name === 'warehouse_id')) {
    try { 
      let warehouse = await db.get('SELECT id FROM warehouses LIMIT 1');
      if (!warehouse) {
        const res = await db.run('INSERT INTO warehouses (name, location) VALUES (?, ?)', ['Gudang Utama', 'Pusat']);
        warehouse = { id: res.lastID };
      }
      await db.exec(`ALTER TABLE transactions ADD COLUMN warehouse_id INTEGER DEFAULT ${warehouse.id}`); 
    } catch(e) {}
  }

  // Initial Seed for Settings
  const settingsCount = await db.get('SELECT COUNT(*) as count FROM settings');
  if (settingsCount.count === 0) {
    await db.run('INSERT INTO settings (id, app_name, logo_url, owner_phone, report_time, auto_report_enabled) VALUES (1, ?, ?, ?, ?, ?)', ['StokKu', '', '', '17:00', 1]);
  }

  // Initial Seed for Warehouses if empty
  const warehouseCount = await db.get('SELECT COUNT(*) as count FROM warehouses');
  if (warehouseCount.count === 0) {
    await db.run('INSERT INTO warehouses (name, location) VALUES (?, ?)', ['Gudang Utama', 'Pusat']);
    await db.run('INSERT INTO warehouses (name, location) VALUES (?, ?)', ['Gudang Cabang', 'Utara']);
  }

  return db;
}

module.exports = initDb;
