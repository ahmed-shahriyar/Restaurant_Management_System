// server.js
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();

app.use(cors());
app.use(express.json());

// DB connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'restaurant_db'
});

db.connect(err => {
  if (err) throw err;
  console.log('Connected to MySQL');
});

// Create tables if not exist
app.get('/init', (req, res) => {
  const queries = [
    `CREATE TABLE IF NOT EXISTS Staff (
      emp_id INT PRIMARY KEY,
      emp_name VARCHAR(100),
      category VARCHAR(50),
      salary DECIMAL(10, 2)
    )`,

    `CREATE TABLE IF NOT EXISTS Customer (
      ID INT PRIMARY KEY,
      Name VARCHAR(100),
      Address VARCHAR(255),
      Phone VARCHAR(20)
    )`,

    `CREATE TABLE IF NOT EXISTS Product (
      Code INT PRIMARY KEY,
      Name VARCHAR(100),
      Category VARCHAR(50),
      Price DECIMAL(10, 2)
    )`,

    `CREATE TABLE IF NOT EXISTS Orders (
      Order_ID INT PRIMARY KEY,
      Customer_ID INT,
      FOREIGN KEY (Customer_ID) REFERENCES Customer(ID)
    )`,

    `CREATE TABLE IF NOT EXISTS OrderDetails (
      Order_ID INT,
      Product_ID INT,
      Quantity INT,
      emp_id INT,
      PRIMARY KEY (Order_ID, Product_ID),
      FOREIGN KEY (Order_ID) REFERENCES Orders(Order_ID),
      FOREIGN KEY (Product_ID) REFERENCES Product(Code),
      FOREIGN KEY (emp_id) REFERENCES Staff(emp_id)
    )`
  ];

  queries.forEach(q => db.query(q, (err) => { if (err) throw err; }));
  res.send('Tables initialized');
});
//--------------------------DashBoard----------------------//
app.get('/api/stats/total-staff', (req, res) => {
  const sql = `SELECT COUNT(*) as totalStaff FROM Staff`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results[0]);
  });
});

// 2. Active Customers count (assuming active means customers who placed orders)
app.get('/api/stats/active-customers', (req, res) => {
  const sql = `
    SELECT COUNT(DISTINCT Customer_ID) as activeCustomers 
    FROM Orders
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results[0]);
  });
});

// 3. Menu Items count (total products)
app.get('/api/stats/menu-items', (req, res) => {
  const sql = `SELECT COUNT(*) as menuItems FROM Product`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results[0]);
  });
});

// 4. Today's Orders count
app.get('/api/stats/todays-orders', (req, res) => {
  const sql = `
    SELECT COUNT(*) as todaysOrders 
    FROM Orders 
    WHERE DATE(OrderDate) = CURDATE()
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results[0]);
  });
});

// 5. Recent Orders (last 5)
app.get('/api/orders/recent', (req, res) => {
  const sql = `
    SELECT o.Order_ID, c.Name as customerName, 
           SUM(od.Quantity * p.Price) as amount, 
           o.Status
    FROM Orders o
    JOIN Customer c ON o.Customer_ID = c.ID
    JOIN OrderDetails od ON od.Order_ID = o.Order_ID
    JOIN Product p ON od.Product_ID = p.Code
    GROUP BY o.Order_ID
    ORDER BY o.OrderDate DESC
    LIMIT 5
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// 6. Top Selling Items (by total orders and revenue)
app.get('/api/items/top-selling', (req, res) => {
  const sql = `
    SELECT p.Name, 
           SUM(od.Quantity) as totalOrders, 
           SUM(od.Quantity * p.Price) as revenue
    FROM OrderDetails od
    JOIN Product p ON od.Product_ID = p.Code
    GROUP BY p.Code
    ORDER BY totalOrders DESC
    LIMIT 5
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    // Format revenue as string with $ symbol, if you want
    const formatted = results.map(row => ({
      name: row.Name,
      orders: row.totalOrders,
      revenue: `$${row.revenue.toFixed(2)}`
    }));
    res.json(formatted);
  });
});

// ------------------ CRUD ROUTES ------------------ //

// STAFF CRUD
app.get('/staff', (req, res) => {
  db.query('SELECT * FROM Staff', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.post('/staff', (req, res) => {
  const { emp_id, emp_name, category, salary } = req.body;
  db.query('INSERT INTO Staff VALUES (?, ?, ?, ?)', [emp_id, emp_name, category, salary], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Staff added');
  });
});

app.put('/staff/:id', (req, res) => {
  const { emp_name, category, salary } = req.body;
  db.query('UPDATE Staff SET emp_name=?, category=?, salary=? WHERE emp_id=?', [emp_name, category, salary, req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Staff updated');
  });
});

app.delete('/staff/:id', (req, res) => {
  db.query('DELETE FROM Staff WHERE emp_id=?', [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Staff deleted');
  });
});

// CUSTOMER CRUD
app.get('/customers', (req, res) => {
  db.query('SELECT * FROM Customer', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.post('/customers', (req, res) => {
  const { ID, Name, Address, Phone } = req.body;
  db.query('INSERT INTO Customer VALUES (?, ?, ?, ?)', [ID, Name, Address, Phone], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Customer added');
  });
});

app.put('/customers/:id', (req, res) => {
  const { Name, Address, Phone } = req.body;
  db.query('UPDATE Customer SET Name=?, Address=?, Phone=? WHERE ID=?', [Name, Address, Phone, req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Customer updated');
  });
});

app.delete('/customers/:id', (req, res) => {
  db.query('DELETE FROM Customer WHERE ID=?', [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Customer deleted');
  });
});

// PRODUCT CRUD
app.get('/products', (req, res) => {
  db.query('SELECT * FROM Product', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.post('/products', (req, res) => {
  const { Code, Name, Category, Price } = req.body;
  db.query('INSERT INTO Product VALUES (?, ?, ?, ?)', [Code, Name, Category, Price], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Product added');
  });
});

app.put('/products/:id', (req, res) => {
  const { Name, Category, Price } = req.body;
  db.query('UPDATE Product SET Name=?, Category=?, Price=? WHERE Code=?', [Name, Category, Price, req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Product updated');
  });
});

app.delete('/products/:id', (req, res) => {
  db.query('DELETE FROM Product WHERE Code=?', [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Product deleted');
  });
});

// ORDERS CRUD
app.get('/orders', (req, res) => {
  db.query('SELECT * FROM Orders', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.post('/orders', (req, res) => {
  const { Order_ID, Customer_ID } = req.body;
  db.query('INSERT INTO Orders VALUES (?, ?)', [Order_ID, Customer_ID], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Order created');
  });
});

app.put('/orders/:id', (req, res) => {
  const { Customer_ID } = req.body;
  db.query('UPDATE Orders SET Customer_ID=? WHERE Order_ID=?', [Customer_ID, req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Order updated');
  });
});

app.delete('/orders/:id', (req, res) => {
  db.query('DELETE FROM Orders WHERE Order_ID=?', [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Order deleted');
  });
});

// ORDER DETAILS CRUD
app.get('/order-details', (req, res) => {
  db.query('SELECT * FROM OrderDetails', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.post('/order-details', (req, res) => {
  const { Order_ID, Product_ID, Quantity, emp_id } = req.body;
  db.query('INSERT INTO OrderDetails VALUES (?, ?, ?, ?)', [Order_ID, Product_ID, Quantity, emp_id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Order detail added');
  });
});

app.put('/order-details', (req, res) => {
  const { Order_ID, Product_ID, Quantity, emp_id } = req.body;
  db.query('UPDATE OrderDetails SET Quantity=?, emp_id=? WHERE Order_ID=? AND Product_ID=?', [Quantity, emp_id, Order_ID, Product_ID], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Order detail updated');
  });
});

app.delete('/order-details', (req, res) => {
  const { Order_ID, Product_ID } = req.body;
  db.query('DELETE FROM OrderDetails WHERE Order_ID=? AND Product_ID=?', [Order_ID, Product_ID], (err) => {
    if (err) return res.status(500).send(err);
    res.send('Order detail deleted');
  });
});

//Billong
app.get("/bills", (req, res) => {
  db.query("SELECT * FROM Bills", (err, bills) => {
    if (err) return res.status(500).send(err);

    // For simplicity, return bills directly. You'd normally JOIN tables
    res.json(bills);
  });
});

// POST create bill
app.post("/bills", (req, res) => {
  const {
    Bill_ID,
    Order_ID,
    Subtotal,
    Tax,
    Total,
    Status,
    PaymentMethod,
    CreatedAt
  } = req.body;

  const sql = `INSERT INTO Bills
    (Bill_ID, Order_ID, Subtotal, Tax, Total, Status, PaymentMethod, CreatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(
    sql,
    [Bill_ID, Order_ID, Subtotal, Tax, Total, Status, PaymentMethod, CreatedAt],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Bill created successfully");
    }
  );
});

// PUT update bill status
app.put("/bills/:id", (req, res) => {
  const { Status } = req.body;
  db.query(
    "UPDATE Bills SET Status = ? WHERE Bill_ID = ?",
    [Status, req.params.id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Bill status updated");
    }
  );
});

// DELETE bill
app.delete("/bills/:id", (req, res) => {
  db.query("DELETE FROM Bills WHERE Bill_ID = ?", [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send("Bill deleted");
  });
});


// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
