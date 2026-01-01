/* backend/server.js */
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer'); // File handling
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// --- CONFIGURATION ---
const PORT = 5000;
const JWT_SECRET = "super_secret_funding_key_123"; // In prod, use .env
// REPLACE THIS LINE:
// const MONGO_URI = "mongodb://127.0.0.1:27017/fundingspree";

const MONGO_URI = "mongodb+srv://a5k2uh_db_user:123123123@cluster0.nwzjphh.mongodb.net/?appName=Cluster0";

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// --- MONGODB CONNECTION ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ DB Error:', err));

// --- USER MODEL ---
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  mobile: { type: String, unique: true },
  pan: String,
  aadhaar: String,
  password: String,
  documents: [{ filename: String, path: String, date: Date }]
});

const User = mongoose.model('User', userSchema);

// --- FILE UPLOAD CONFIG (Local Storage for Dev) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// --- UTILS: MOCK OTP (Real implementation commented below) ---
const sendOTP = (contact, type) => {
  const otp = Math.floor(1000 + Math.random() * 9000);
  console.log(`\n🔔 [MOCK OTP] Sent to ${type} (${contact}): ${otp}\n`);
  return otp.toString();
};

/* FOR REAL OTP (Twilio/SendGrid):
   Uncomment this when you have API Keys.
   const client = require('twilio')(accountSid, authToken);
   client.messages.create({body: `Your OTP is ${otp}`, from: '+123456', to: mobile});
*/

// --- ROUTES ---

// 1. REGISTER
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, mobile, pan, aadhaar, password } = req.body;

    // Check existing
    const existing = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existing) return res.status(400).json({ error: "User already exists" });

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User
    const newUser = new User({
      name, email, mobile, pan, aadhaar, 
      password: hashedPassword
    });
    await newUser.save();

    // Send Verification OTPs
    sendOTP(email, "Email");
    sendOTP(mobile, "Mobile");

    res.status(201).json({ message: "Registration successful! Please login." });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 2. LOGIN
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(400).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // Generate Token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
    
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 3. GET USER DATA (Protected)
app.get('/api/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(401).json({ error: "Invalid Token" });
  }
});

// 4. UPLOAD DOCUMENT (Protected)
app.post('/api/upload', upload.single('document'), async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Save file info to DB
    const user = await User.findById(decoded.id);
    user.documents.push({
      filename: req.file.originalname,
      path: req.file.path,
      date: new Date()
    });
    await user.save();

    res.json({ message: "Document uploaded successfully", file: req.file });
  } catch (err) {
    res.status(500).json({ error: "Upload failed" });
  }
});

// Start Server
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));