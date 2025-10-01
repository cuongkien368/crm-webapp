const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = new sqlite3.Database('./crm.sqlite');

// ----------------- CREATE TABLES -----------------
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, name TEXT, address TEXT, contact TEXT, note TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, name TEXT, address TEXT, contact TEXT, products TEXT, note TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, name TEXT, specs TEXT, packaging TEXT, note TEXT
  )`);
});

// ----------------- Customers API -----------------
app.get('/api/customers', (req,res)=>{
  db.all("SELECT * FROM customers", (err, rows)=>{ res.json(rows); });
});

app.get('/api/customers/:id', (req,res)=>{
  db.get("SELECT * FROM customers WHERE id=?", [req.params.id], (err,row)=>{ res.json(row); });
});

app.post('/api/customers', (req,res)=>{
  const {code,name,address,contact,note} = req.body;
  db.run("INSERT INTO customers (code,name,address,contact,note) VALUES (?,?,?,?,?)",
    [code,name,address,contact,note],
    function(err){ res.json({ok:true, id:this.lastID}); }
  );
});

app.put('/api/customers/:id', (req,res)=>{
  const {code,name,address,contact,note} = req.body;
  db.run("UPDATE customers SET code=?,name=?,address=?,contact=?,note=? WHERE id=?",
    [code,name,address,contact,note, req.params.id],
    function(err){ res.json({ok:true}); }
  );
});

app.delete('/api/customers/:id', (req,res)=>{
  db.run("DELETE FROM customers WHERE id=?", [req.params.id], function(err){ res.json({ok:true}); });
});

// ----------------- Suppliers API -----------------
app.get('/api/suppliers', (req,res)=>{
  db.all("SELECT * FROM suppliers", (err, rows)=>{ res.json(rows); });
});

app.get('/api/suppliers/:id', (req,res)=>{
  db.get("SELECT * FROM suppliers WHERE id=?", [req.params.id], (err,row)=>{ res.json(row); });
});

app.post('/api/suppliers', (req,res)=>{
  const {code,name,address,contact,products,note} = req.body;
  db.run("INSERT INTO suppliers (code,name,address,contact,products,note) VALUES (?,?,?,?,?,?)",
    [code,name,address,contact,products,note],
    function(err){ res.json({ok:true, id:this.lastID}); }
  );
});

app.put('/api/suppliers/:id', (req,res)=>{
  const {code,name,address,contact,products,note} = req.body;
  db.run("UPDATE suppliers SET code=?,name=?,address=?,contact=?,products=?,note=? WHERE id=?",
    [code,name,address,contact,products,note, req.params.id],
    function(err){ res.json({ok:true}); }
  );
});

app.delete('/api/suppliers/:id', (req,res)=>{
  db.run("DELETE FROM suppliers WHERE id=?", [req.params.id], function(err){ res.json({ok:true}); });
});

// ----------------- Products API -----------------
app.get('/api/products', (req,res)=>{
  db.all("SELECT * FROM products", (err, rows)=>{ res.json(rows); });
});

app.get('/api/products/:id', (req,res)=>{
  db.get("SELECT * FROM products WHERE id=?", [req.params.id], (err,row)=>{ res.json(row); });
});

app.post('/api/products', (req,res)=>{
  const {code,name,specs,packaging,note} = req.body;
  db.run("INSERT INTO products (code,name,specs,packaging,note) VALUES (?,?,?,?,?)",
    [code,name,specs,packaging,note],
    function(err){ res.json({ok:true, id:this.lastID}); }
  );
});

app.put('/api/products/:id', (req,res)=>{
  const {code,name,specs,packaging,note} = req.body;
  db.run("UPDATE products SET code=?,name=?,specs=?,packaging=?,note=? WHERE id=?",
    [code,name,specs,packaging,note, req.params.id],
    function(err){ res.json({ok:true}); }
  );
});

app.delete('/api/products/:id', (req,res)=>{
  db.run("DELETE FROM products WHERE id=?", [req.params.id], function(err){ res.json({ok:true}); });
});

// ----------------- Start server -----------------
app.listen(3000, ()=>{ console.log("Server running at http://localhost:3000"); });
