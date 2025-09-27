const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');

const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Load existing data from JSON file, or initialize empty array
let symptomHistory = [];
if (fs.existsSync(DATA_FILE)) {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    symptomHistory = JSON.parse(data);
  } catch (err) {
    console.error("Error reading data.json:", err);
  }
}

// Helper function to save data to JSON
function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(symptomHistory, null, 2));
}

// API routes
app.post('/api/symptoms', (req, res) => {
  const { symptoms, severity } = req.body;
  if (!symptoms || !severity) return res.status(400).json({ message: "Missing data" });

  const entry = { date: new Date().toLocaleString(), symptoms, severity };
  symptomHistory.push(entry);
  saveData();
  res.json({ message: "Saved", entry });
});

app.get('/api/symptoms', (req, res) => res.json(symptomHistory));

app.delete('/api/symptoms', (req, res) => {
  symptomHistory = [];
  saveData();
  res.json({ message: "Cleared" });
});

// Catch-all to serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server on free port
function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error(err);
    }
  });
}

startServer(3000);

