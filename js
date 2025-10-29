const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const SECRET_KEY = "mybanksecret";
let account = { balance: 1000 };

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "Missing Authorization header" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token missing" });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
};

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "sahil" && password === "12345") {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
    res.json({ token });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

app.get("/balance", authMiddleware, (req, res) => {
  res.json({ balance: account.balance });
});

app.post("/deposit", authMiddleware, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid deposit amount" });
  account.balance += amount;
  res.json({ message: "Deposit successful", balance: account.balance });
});

app.post("/withdraw", authMiddleware, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid withdrawal amount" });
  if (amount > account.balance) return res.status(400).json({ message: "Insufficient balance" });
  account.balance -= amount;
  res.json({ message: "Withdrawal successful", balance: account.balance });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
