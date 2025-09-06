const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",     // your MySQL username
  password: "Bench123$qwert",     // your MySQL password
  database: "smartfault" // create this database in MySQL
});

db.connect(err => {
  if (err) {
    console.error("Database connection failed:", err);
  } else {
    console.log("Connected to MySQL!");
  }
});

// Signup route
app.post("/signup", (req, res) => {
  const { name, email, password, role } = req.body;
  const sql = "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, email, password, role], (err, result) => {
    if (err) {
      return res.status(500).send({ message: "Error saving user", error: err });
    }
    res.send({ message: "User registered successfully!" });
  });
});

// Login route
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
  db.query(sql, [email, password], (err, results) => {
    if (err) return res.status(500).send({ message: "Error logging in" });
    if (results.length > 0) {
      res.send({ message: "Login successful", user: results[0] });
    } else {
      res.status(401).send({ message: "Invalid credentials" });
    }
  });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
