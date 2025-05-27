// backend/routes/userData.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const DATA_FILE = path.join(__dirname, '../data/user-data.json');

// Helper: Load existing data
function loadData() {
  if (!fs.existsSync(DATA_FILE)) return {};
  const content = fs.readFileSync(DATA_FILE, 'utf-8');
  return content ? JSON.parse(content) : {};
}

// Helper: Save all data
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// POST /save-user-data
router.post('/save-user-data', (req, res) => {
  const user = req.body;
  if (!user.email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const data = loadData();
  data[user.email] = user;
  saveData(data);

  res.json({ success: true });
});

// GET /user-data?email=...
router.get('/user-data', (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ error: 'Email query param is required' });
  }

  const data = loadData();
  const userData = data[email];
  if (userData) {
    res.json(userData);
  } else {
    res.status(404).json({ error: 'User data not found' });
  }
});

module.exports = router;
