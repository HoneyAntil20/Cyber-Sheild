const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, initDb } = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  }
});

const port = 5000;
const SECRET_KEY = 'v-iot-shield-secret-key-2025';

app.use(cors());
app.use(express.json());

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access denied' });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

// --- Auth Endpoints ---
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '24h' });
    res.json({ 
      success: true, 
      token,
      user: { id: user.id, name: user.name, role: user.role } 
    });
  });
});

// --- Devices Endpoints ---
app.get('/api/devices', (req, res) => {
  db.all("SELECT * FROM devices", [], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

app.get('/api/devices/:id', (req, res) => {
  db.get("SELECT * FROM devices WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ message: err.message });
    row ? res.json(row) : res.status(404).json({ message: 'Device not found' });
  });
});

app.post('/api/devices', (req, res) => {
  const { name, type, status, containerId, ip } = req.body;
  const id = Date.now().toString();
  const lastSeen = 'Just now';
  const threats = 0;

  db.run("INSERT INTO devices (id, name, type, status, containerId, ip, lastSeen, threats) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [id, name, type, status, containerId, ip, lastSeen, threats],
    function(err) {
      if (err) return res.status(500).json({ message: err.message });
      const newDevice = { id, name, type, status, containerId, ip, lastSeen, threats };
      io.emit('device_added', newDevice);
      res.status(201).json(newDevice);
    }
  );
});

app.patch('/api/devices/:id', (req, res) => {
  const fields = Object.keys(req.body);
  const values = Object.values(req.body);
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  
  db.run(`UPDATE devices SET ${setClause} WHERE id = ?`, [...values, req.params.id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Device not found' });
    
    db.get("SELECT * FROM devices WHERE id = ?", [req.params.id], (err, row) => {
      io.emit('device_updated', row);
      res.json(row);
    });
  });
});

app.delete('/api/devices/:id', (req, res) => {
  db.run("DELETE FROM devices WHERE id = ?", [req.params.id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    io.emit('device_deleted', req.params.id);
    res.status(204).send();
  });
});

// --- Alerts Endpoints ---
app.get('/api/alerts', (req, res) => {
  db.all("SELECT * FROM alerts ORDER BY time DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

app.post('/api/alerts', (req, res) => {
  const { device, deviceId, threatType, severity, status, sourceIp, country, protocol, port, description } = req.body;
  const id = `ALT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
  const time = new Date().toISOString().replace('T', ' ').split('.')[0];

  db.run("INSERT INTO alerts (id, time, device, deviceId, threatType, severity, status, sourceIp, country, protocol, port, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [id, time, device, deviceId, threatType, severity, status, sourceIp, country, protocol, port, description],
    function(err) {
      if (err) return res.status(500).json({ message: err.message });
      
      // Update device threat count
      db.run("UPDATE devices SET threats = threats + 1 WHERE id = ?", [deviceId]);
      
      const newAlert = { id, time, device, deviceId, threatType, severity, status, sourceIp, country, protocol, port, description };
      io.emit('new_alert', newAlert);
      res.status(201).json(newAlert);
    }
  );
});

app.patch('/api/alerts/:id', (req, res) => {
  const fields = Object.keys(req.body);
  const values = Object.values(req.body);
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  
  db.run(`UPDATE alerts SET ${setClause} WHERE id = ?`, [...values, req.params.id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    
    db.get("SELECT * FROM alerts WHERE id = ?", [req.params.id], (err, row) => {
      io.emit('alert_updated', row);
      res.json(row);
    });
  });
});

// --- Stats and Analytics (Derived from DB) ---
app.get('/api/stats/dashboard', (req, res) => {
  db.get("SELECT COUNT(*) as totalAlerts FROM alerts", (err, alertRow) => {
    db.get("SELECT COUNT(*) as devicesAtRisk FROM devices WHERE status = 'at-risk'", (err, riskRow) => {
      db.get("SELECT COUNT(*) as isolatedDevices FROM devices WHERE status = 'isolated'", (err, isolatedRow) => {
        // Simple logic for AI threat level
        let aiThreatLevel = 'LOW';
        if (alertRow.totalAlerts > 10) aiThreatLevel = 'MEDIUM';
        if (alertRow.totalAlerts > 20) aiThreatLevel = 'HIGH';

        res.json({
          totalAlerts: alertRow.totalAlerts,
          devicesAtRisk: riskRow.devicesAtRisk,
          isolatedDevices: isolatedRow.isolatedDevices,
          aiThreatLevel,
        });
      });
    });
  });
});

app.get('/api/stats/ai-detection', (req, res) => {
  // We can generate some semi-random data based on alert counts for the baseline/current
  const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'];
  const normalBehavior = hours.map(h => ({ time: h, value: 40 + Math.random() * 20 }));
  const currentBehavior = hours.map(h => ({ time: h, value: 40 + Math.random() * 60 }));

  res.json({ normalBehavior, currentBehavior });
});

app.get('/api/stats/network', (req, res) => {
  db.all("SELECT country, COUNT(*) as attacks FROM alerts GROUP BY country ORDER BY attacks DESC", (err, countryRows) => {
    db.all("SELECT protocol, COUNT(*) as value FROM alerts GROUP BY protocol", (err, protocolRows) => {
      db.all("SELECT port, COUNT(*) as value FROM alerts GROUP BY port", (err, portRows) => {
        
        const total = countryRows.reduce((acc, row) => acc + row.attacks, 0);
        const attacksByCountry = countryRows.map(r => ({
          country: r.country,
          attacks: r.attacks,
          percentage: total > 0 ? Math.round((r.attacks / total) * 100) : 0
        }));

        const protocolColors = { 'TCP': '#00E5FF', 'UDP': '#00E676', 'HTTP': '#FFC107', 'DNS': '#FF3D57', 'HTTPS': '#9C27B0' };
        const protocolUsage = protocolRows.map(r => ({
          protocol: r.protocol,
          value: r.value,
          color: protocolColors[r.protocol] || '#9E9E9E'
        }));

        const portDistribution = portRows.map(r => ({
          port: r.port,
          value: r.value
        }));

        // Mock timeline for now as it needs more complex time parsing
        const timeline = [
          { time: '00:00', attacks: 23 }, { time: '04:00', attacks: 12 }, { time: '08:00', attacks: 45 }, { time: '12:00', attacks: 78 }, { time: '16:00', attacks: 92 }, { time: '20:00', attacks: 67 }, { time: '24:00', attacks: 34 },
        ];

        res.json({
          attacksByCountry,
          portDistribution,
          protocolUsage,
          timeline
        });
      });
    });
  });
});

// --- Chatbot Assist endpoint ---
// --- Chatbot Endpoints ---
app.get('/api/chatbot/messages', (req, res) => {
  db.all("SELECT * FROM messages ORDER BY timestamp ASC", [], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

app.post('/api/chatbot/messages', (req, res) => {
  const { text, sender } = req.body;
  const timestamp = new Date().toISOString();
  db.run("INSERT INTO messages (text, sender, timestamp) VALUES (?, ?, ?)", [text, sender, timestamp], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    res.status(201).json({ id: this.lastID, text, sender, timestamp });
  });
});

app.delete('/api/chatbot/messages', (req, res) => {
  db.run("DELETE FROM messages", [], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.status(204).send();
  });
});

app.get('/api/chatbot/status', (req, res) => {
  db.all("SELECT * FROM devices", [], (err, devices) => {
    db.all("SELECT * FROM alerts", [], (err, alerts) => {
      res.json({
        totalDevices: devices.length,
        onlineDevices: devices.filter(d => d.status === 'safe').length,
        threatsDetected: alerts.length,
        criticalThreats: alerts.filter(a => a.severity === 'high').length,
        aiStatus: 'MEDIUM'
      });
    });
  });
});

// Initialize DB and start server
initDb().then(() => {
  server.listen(port, () => {
    console.log(`Backend server running at http://localhost:${port}`);
  });
});

io.on('connection', (socket) => {
  console.log('Client connected to V-IOT SHIELD WebSocket');
  socket.on('disconnect', () => console.log('Client disconnected'));
});
