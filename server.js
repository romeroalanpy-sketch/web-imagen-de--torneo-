const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const storageDir = process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;
const dbPath = path.join(storageDir, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("Error opening database:", err.message);
  else {
    db.run(`CREATE TABLE IF NOT EXISTS store (
      key TEXT PRIMARY KEY,
      value TEXT
    )`);
  }
});

app.get('/api/state/:key', (req, res) => {
  const { key } = req.params;
  db.get("SELECT value FROM store WHERE key = ?", [key], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (row) {
      res.json({ value: row.value });
    } else {
      res.json({ value: null });
    }
  });
});

app.post('/api/state/:key', (req, res) => {
  const { key } = req.params;
  const { value } = req.body;
  
  db.run(`REPLACE INTO store (key, value) VALUES (?, ?)`, [key, value], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
