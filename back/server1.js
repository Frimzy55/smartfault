const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SECRET_KEY = "your_secret_key"; // keep this secret!

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",     // your MySQL username
  password: "Bench123$qwert",     // your MySQL password
  database: "smartfault" // create this database in MySQL
});

db.connect((err) => {
  if (err) console.error("DB connection failed:", err);
  else console.log("Connected to MySQL!");
});

// Signup
app.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  const sql = "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, email, hashedPassword, role], (err, result) => {
    if (err) return res.status(500).send({ message: "Error saving user", error: err });
    res.send({ message: "User registered successfully!" });
  });
});

// Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";
  db.query(sql, [email], async (err, results) => {
    if (err) return res.status(500).send({ message: "Login error" });
    if (results.length === 0) return res.status(401).send({ message: "User not found" });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).send({ message: "Invalid password" });

    // Generate JWT
    const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: "1h" });
    res.send({ message: "Login successful", token, user: { id: user.id, name: user.name, role: user.role } });
  });
});

// Middleware to verify token and role
const authMiddleware = (roles = []) => (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).send({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).send({ message: "No token provided" });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).send({ message: "Invalid token" });

    // Check role
    if (roles.length && !roles.includes(decoded.role)) {
      return res.status(403).send({ message: "Access denied" });
    }

    req.user = decoded;
    next();
  });
};

// Protected route example
app.get("/admin-data", authMiddleware(["ADMIN"]), (req, res) => {
  res.send({ message: "This data is only for admins!" });
});

app.get("/tech-data", authMiddleware(["TECHNICIAN", "ADMIN"]), (req, res) => {
  res.send({ message: "Data for technicians or admins" });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
