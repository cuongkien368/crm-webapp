

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(bodyParser.json());
const db = new sqlite3.Database('./crm.sqlite');

db.serialize(()=>{
  // Customers
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    address TEXT,
    contact TEXT,
    note TEXT
  )`);

  // Suppliers
  db.run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    address TEXT,
    contact TEXT,
    products TEXT,
    note TEXT
  )`);

  // Products
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    specs TEXT,
    packaging TEXT,
    note TEXT
  )`);

  // Pricing
  db.run(`CREATE TABLE IF NOT EXISTS pricing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productCode TEXT,
    supplierCode TEXT,
    purchasePrice REAL,
    currency TEXT,
    MOQ INTEGER,
    shippingCost REAL,
    deliveryTime TEXT,
    note TEXT
  )`);

  // Requests
  db.run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quoteCode TEXT UNIQUE,
    customerCode TEXT,
    productCode TEXT,
    supplierCode TEXT,
    quantity INTEGER,
    quotedPrice REAL,
    dateCreated TEXT,
    status TEXT
  )`);
});


// ----------------- CREATE TABLES -----------------
db.serialize(() => {
  // Customers
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, name TEXT, address TEXT, contact TEXT, note TEXT
  )`);
  // Suppliers
  db.run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, name TEXT, address TEXT, contact TEXT, products TEXT, note TEXT
  )`);
  // Products
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, name TEXT, specs TEXT, packaging TEXT, note TEXT
  )`);
  // Pricing
  db.run(`CREATE TABLE IF NOT EXISTS pricing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productCode TEXT,
    supplierCode TEXT,
    purchasePrice REAL,
    currency TEXT,
    MOQ INTEGER,
    shippingCost REAL,
    deliveryTime TEXT,
    note TEXT
  )`);
  // Requests
  db.run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quoteCode TEXT,
    customerCode TEXT,
    productCode TEXT,
    supplierCode TEXT,
    quantity INTEGER,
    quotedPrice REAL,
    dateCreated TEXT,
    status TEXT
  )`);
});

db.serialize(()=>{
  db.run("PRAGMA foreign_keys = ON");

  // Customers
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    address TEXT,
    contact TEXT,
    note TEXT
  )`);

  // Suppliers
  db.run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    address TEXT,
    contact TEXT,
    products TEXT,
    note TEXT
  )`);

  // Products
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    specs TEXT,
    packaging TEXT,
    note TEXT
  )`);

  // Pricing
  db.run(`CREATE TABLE IF NOT EXISTS pricing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productCode TEXT,
    supplierCode TEXT,
    purchasePrice REAL,
    currency TEXT,
    MOQ INTEGER,
    shippingCost REAL,
    deliveryTime TEXT,
    note TEXT,
    FOREIGN KEY (productCode) REFERENCES products(code),
    FOREIGN KEY (supplierCode) REFERENCES suppliers(code)
  )`);

  // Requests
  db.run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quoteCode TEXT UNIQUE,
    customerCode TEXT,
    productCode TEXT,
    supplierCode TEXT,
    quantity INTEGER,
    quotedPrice REAL,
    dateCreated TEXT,
    status TEXT,
    FOREIGN KEY (customerCode) REFERENCES customers(code),
    FOREIGN KEY (productCode) REFERENCES products(code),
    FOREIGN KEY (supplierCode) REFERENCES suppliers(code)
  )`);
});




// ----------------- GENERIC CRUD FUNCTION -----------------
function crudRoutes(table, fields){
  // GET all
  app.get(`/api/${table}`, (req,res)=>db.all(`SELECT * FROM ${table}`, (err,rows)=>res.json(rows)));
  // GET single
  app.get(`/api/${table}/:id`, (req,res)=>db.get(`SELECT * FROM ${table} WHERE id=?`, [req.params.id], (err,row)=>res.json(row)));
  // POST
  app.post(`/api/${table}`, (req,res)=>{
    const vals = fields.map(f=>req.body[f]);
    db.run(`INSERT INTO ${table} (${fields.join(',')}) VALUES (${fields.map(_=>'?').join(',')})`,
      vals, function(err){ res.json({ok:true,id:this.lastID}); });
  });
  // PUT
  app.put(`/api/${table}/:id`, (req,res)=>{
    const vals = fields.map(f=>req.body[f]);
    db.run(`UPDATE ${table} SET ${fields.map(f=>f+'=?').join(',')} WHERE id=?`,
      [...vals, req.params.id], function(err){ res.json({ok:true}); });
  });
  // DELETE
  app.delete(`/api/${table}/:id`, (req,res)=>db.run(`DELETE FROM ${table} WHERE id=?`, [req.params.id], function(err){ res.json({ok:true}); }));
}

// ----------------- ROUTES -----------------
crudRoutes('customers',['code','name','address','contact','note']);
crudRoutes('suppliers',['code','name','address','contact','products','note']);
crudRoutes('products',['code','name','specs','packaging','note']);
crudRoutes('pricing',['productCode','supplierCode','purchasePrice','currency','MOQ','shippingCost','deliveryTime','note']);
crudRoutes('requests',['quoteCode','customerCode','productCode','supplierCode','quantity','quotedPrice','dateCreated','status']);


// ... crudRoutes() cho customers, suppliers, products, pricing, requests
crudRoutes('customers',['code','name','address','contact','note']);
crudRoutes('suppliers',['code','name','address','contact','products','note']);
crudRoutes('products',['code','name','specs','packaging','note']);
crudRoutes('pricing',['productCode','supplierCode','purchasePrice','currency','MOQ','shippingCost','deliveryTime','note']);
crudRoutes('requests',['quoteCode','customerCode','productCode','supplierCode','quantity','quotedPrice','dateCreated','status']);

/// 1️⃣ Import, setup express, sqlite
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = new sqlite3.Database('./crm.sqlite');

// 2️⃣ Tạo bảng (Customers, Suppliers, Products, Pricing, Requests)
// ... (code CREATE TABLE ở đây)

// 3️⃣ CRUD routes
function crudRoutes(table, fields){
  // ... (GET, POST, PUT, DELETE)
}

crudRoutes('customers',['code','name','address','contact','note']);
crudRoutes('suppliers',['code','name','address','contact','products','note']);
crudRoutes('products',['code','name','specs','packaging','note']);
crudRoutes('pricing',['productCode','supplierCode','purchasePrice','currency','MOQ','shippingCost','deliveryTime','note']);
crudRoutes('requests',['quoteCode','customerCode','productCode','supplierCode','quantity','quotedPrice','dateCreated','status']);

// 4️⃣ --- CHÈN API JOIN Ở ĐÂY ---
// Ví dụ:

// Requests full info
app.get('/api/requests_full', (req, res) => {
  const sql = `
    SELECT r.*, 
           c.name as customerName, 
           p.name as productName, 
           s.name as supplierName
    FROM requests r
    LEFT JOIN customers c ON r.customerCode = c.code
    LEFT JOIN products p ON r.productCode = p.code
    LEFT JOIN suppliers s ON r.supplierCode = s.code
  `;
  db.all(sql, [], (err, rows) => {
    if(err) return res.json({error: err.message});
    res.json(rows);
  });
});

// Pricing full info
app.get('/api/pricing_full', (req, res) => {
  const sql = `
    SELECT pr.*, 
           p.name as productName, 
           s.name as supplierName
    FROM pricing pr
    LEFT JOIN products p ON pr.productCode = p.code
    LEFT JOIN suppliers s ON pr.supplierCode = s.code
  `;
  db.all(sql, [], (err, rows) => {
    if(err) return res.json({error: err.message});
    res.json(rows);
  });
});

// Customers Requests
app.get('/api/customers_requests/:customerCode', (req, res) => {
  const sql = `
    SELECT r.*, 
           p.name as productName, 
           s.name as supplierName
    FROM requests r
    LEFT JOIN products p ON r.productCode = p.code
    LEFT JOIN suppliers s ON r.supplierCode = s.code
    WHERE r.customerCode = ?
  `;
  db.all(sql, [req.params.customerCode], (err, rows) => {
    if(err) return res.json({error: err.message});
    res.json(rows);
  });
});

// Products Pricing
app.get('/api/products_pricing/:productCode', (req, res) => {
  const sql = `
    SELECT pr.*, s.name as supplierName
    FROM pricing pr
    LEFT JOIN suppliers s ON pr.supplierCode = s.code
    WHERE pr.productCode = ?
  `;
  db.all(sql, [req.params.productCode], (err, rows) => {
    if(err) return res.json({error: err.message});
    res.json(rows);
  });
});

// Suppliers Pricing
app.get('/api/suppliers_pricing/:supplierCode', (req, res) => {
  const sql = `
    SELECT pr.*, p.name as productName
    FROM pricing pr
    LEFT JOIN products p ON pr.productCode = p.code
    WHERE pr.supplierCode = ?
  `;
  db.all(sql, [req.params.supplierCode], (err, rows) => {
    if(err) return res.json({error: err.message});
    res.json(rows);
  });
});

// 5️⃣ Start server
app.listen(3000, ()=>console.log('Server running at http://localhost:3000'));


// --- BẮT SERVER ---
app.listen(3000, ()=>console.log('Server running at http://localhost:3000'));


// ----------------- START SERVER -----------------
app.listen(3000, ()=>console.log('Server running at http://localhost:3000'));
