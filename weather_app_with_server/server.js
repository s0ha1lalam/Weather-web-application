const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data', 'weather_history.db');
const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// ensure data dir exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

// open/create db
const db = new sqlite3.Database(DB_PATH, (err)=>{
  if (err) {
    console.error('Failed to open DB', err);
    process.exit(1);
  }
});

// create table
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    city TEXT,
    country TEXT,
    timestamp TEXT,
    payload TEXT
  )`);
});

// POST save history
app.post('/api/history', (req, res) => {
  const weather = req.body.weather;
  if (!weather || !weather.name || !weather.sys) {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  const city = weather.name;
  const country = weather.sys.country || '';
  const timestamp = new Date().toISOString();
  const payload = JSON.stringify(weather);

  // remove existing same city-country to keep unique recent entry
  const delSql = `DELETE FROM history WHERE LOWER(city)=LOWER(?) AND LOWER(country)=LOWER(?)`;
  db.run(delSql, [city, country], function(err){
    if (err) console.error(err);
    const insert = `INSERT INTO history (city,country,timestamp,payload) VALUES (?,?,?,?)`;
    db.run(insert, [city, country, timestamp, payload], function(err){
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'DB insert failed' });
      }
      return res.json({ ok: true, id: this.lastID });
    });
  });
});

// GET history (most recent first, limit 50)
app.get('/api/history', (req, res) => {
  const sql = `SELECT id, city, country, timestamp, payload FROM history ORDER BY id DESC LIMIT 50`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'DB read failed' });
    }
    const result = rows.map(r => ({
      id: r.id,
      city: r.city,
      country: r.country,
      timestamp: r.timestamp,
      payload: JSON.parse(r.payload)
    }));
    res.json(result);
  });
});

// DELETE history
app.delete('/api/history', (req, res) => {
  db.run('DELETE FROM history', [], function(err){
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'DB clear failed' });
    }
    res.json({ ok: true });
  });
});

app.listen(PORT, ()=>{
  console.log(`Server listening on http://localhost:${PORT}`);
});