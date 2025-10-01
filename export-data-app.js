const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// Database
const db = new sqlite3.Database("./export_data.db");

// Helper for async sqlite
const runAsync = (sql, params=[]) => new Promise((resolve, reject)=>{
  db.run(sql, params, function(err){
    if(err) reject(err);
    else resolve(this);
  });
});

const allAsync = (sql, params=[]) => new Promise((resolve, reject)=>{
  db.all(sql, params, (err, rows)=>{
    if(err) reject(err);
    else resolve(rows);
  });
});

// --- Init tables ---
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS customers(
    code TEXT PRIMARY KEY,
    name TEXT,
    address TEXT,
    contact TEXT,
    note TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS suppliers(
    code TEXT PRIMARY KEY,
    name TEXT,
    address TEXT,
    contact TEXT,
    products TEXT,
    note TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS products(
    code TEXT PRIMARY KEY,
    name TEXT,
    specs TEXT,
    packing TEXT,
    image TEXT,
    note TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS pricing(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,
    supplier_code TEXT,
    price REAL,
    moq TEXT,
    shipping TEXT,
    note TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS requests(
    code TEXT PRIMARY KEY,
    customer_code TEXT,
    product_code TEXT,
    quantity INTEGER,
    price REAL,
    status TEXT
  )`);
});

// --- Customers CRUD ---
app.get("/api/customers", async (req,res)=>{
  const rows = await allAsync("SELECT * FROM customers");
  res.json(rows);
});

app.post("/api/customers", async (req,res)=>{
  const {code,name,address,contact,note} = req.body;
  try{
    await runAsync("INSERT INTO customers(code,name,address,contact,note) VALUES(?,?,?,?,?)",
      [code,name,address,contact,note]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.put("/api/customers/:code", async (req,res)=>{
  const code = req.params.code;
  const {name,address,contact,note} = req.body;
  try{
    await runAsync("UPDATE customers SET name=?, address=?, contact=?, note=? WHERE code=?",
      [name,address,contact,note,code]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.delete("/api/customers/:code", async (req,res)=>{
  const code = req.params.code;
  try{
    await runAsync("DELETE FROM customers WHERE code=?", [code]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

// --- Suppliers CRUD ---
app.get("/api/suppliers", async (req,res)=>{
  const rows = await allAsync("SELECT * FROM suppliers");
  res.json(rows);
});

app.post("/api/suppliers", async (req,res)=>{
  const {code,name,address,contact,products,note} = req.body;
  try{
    await runAsync("INSERT INTO suppliers(code,name,address,contact,products,note) VALUES(?,?,?,?,?,?)",
      [code,name,address,contact,products,note]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.put("/api/suppliers/:code", async (req,res)=>{
  const code = req.params.code;
  const {name,address,contact,products,note} = req.body;
  try{
    await runAsync("UPDATE suppliers SET name=?, address=?, contact=?, products=?, note=? WHERE code=?",
      [name,address,contact,products,note,code]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.delete("/api/suppliers/:code", async (req,res)=>{
  const code = req.params.code;
  try{
    await runAsync("DELETE FROM suppliers WHERE code=?", [code]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

// --- Products CRUD ---
app.get("/api/products", async (req,res)=>{
  const rows = await allAsync("SELECT * FROM products");
  res.json(rows);
});

app.post("/api/products", async (req,res)=>{
  const {code,name,specs,packing,image,note} = req.body;
  try{
    await runAsync("INSERT INTO products(code,name,specs,packing,image,note) VALUES(?,?,?,?,?,?)",
      [code,name,specs,packing,image,note]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.put("/api/products/:code", async (req,res)=>{
  const code = req.params.code;
  const {name,specs,packing,image,note} = req.body;
  try{
    await runAsync("UPDATE products SET name=?, specs=?, packing=?, image=?, note=? WHERE code=?",
      [name,specs,packing,image,note,code]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.delete("/api/products/:code", async (req,res)=>{
  const code = req.params.code;
  try{
    await runAsync("DELETE FROM products WHERE code=?", [code]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

// --- Pricing ---
app.get("/api/pricing", async (req,res)=>{
  const rows = await allAsync("SELECT * FROM pricing");
  res.json(rows);
});

app.post("/api/pricing", async (req,res)=>{
  const {product_code,supplier_code,price,moq,shipping,note} = req.body;
  try{
    await runAsync("INSERT INTO pricing(product_code,supplier_code,price,moq,shipping,note) VALUES(?,?,?,?,?,?)",
      [product_code,supplier_code,price,moq,shipping,note]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

// --- Requests / Quotes ---
app.get("/api/requests", async (req,res)=>{
  const rows = await allAsync("SELECT * FROM requests");
  res.json(rows);
});

app.post("/api/requests", async (req,res)=>{
  const {code,customer_code,product_code,quantity,price,status} = req.body;
  try{
    await runAsync("INSERT INTO requests(code,customer_code,product_code,quantity,price,status) VALUES(?,?,?,?,?,?)",
      [code,customer_code,product_code,quantity,price,status]);
    res.json({ok:true});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.listen(port, ()=>{
  console.log(`Server running at http://localhost:${port}`);
});


app.get("/", (req,res)=>{
    res.send("<h2>Backend API chạy OK. Dùng Postman để test /api/customers</h2>");
  });
  