const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users Table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        name TEXT,
        role TEXT
      )`);

      // Devices Table
      db.run(`CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY,
        name TEXT,
        type TEXT,
        status TEXT,
        containerId TEXT,
        ip TEXT,
        lastSeen TEXT,
        threats INTEGER
      )`);

      // Alerts Table
      db.run(`CREATE TABLE IF NOT EXISTS alerts (
        id TEXT PRIMARY KEY,
        time TEXT,
        device TEXT,
        deviceId TEXT,
        threatType TEXT,
        severity TEXT,
        status TEXT,
        sourceIp TEXT,
        country TEXT,
        protocol TEXT,
        port TEXT,
        description TEXT,
        FOREIGN KEY (deviceId) REFERENCES devices (id) ON DELETE CASCADE
      )`);

      // Chat Messages Table
      db.run(`CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT,
        sender TEXT,
        timestamp TEXT
      )`);

      // Initial Data Check
      db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        if (row && row.count === 0) {
          // Add default admin (password: admin)
          // In a real app, use bcrypt to hash passwords
          db.run("INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)", 
            ['admin', '$2a$10$d0OmT8UpLI4MRsaxjqghcu6OScV4bnrKhM344NDbmGpr6i2qnSrpu', 'Admin', 'administrator']);
        }
      });

      db.get("SELECT COUNT(*) as count FROM devices", (err, row) => {
        if (row && row.count === 0) {
          const initialDevices = [
            ['1', 'Smart Camera #1', 'camera', 'safe', 'CNT-CAM-001', '192.168.1.101', '2 mins ago', 0],
            ['2', 'Smart Lock #1', 'lock', 'isolated', 'CNT-LOCK-001', '192.168.1.102', '5 mins ago', 3],
            ['3', 'Smart Bulb #1', 'bulb', 'at-risk', 'CNT-BULB-001', '192.168.1.103', '1 min ago', 1],
            ['4', 'Smart Thermostat', 'thermostat', 'safe', 'CNT-THERM-001', '192.168.1.104', '3 mins ago', 0],
            ['5', 'Smart Camera #2', 'camera', 'safe', 'CNT-CAM-002', '192.168.1.105', '1 min ago', 0],
            ['6', 'Smart Speaker', 'speaker', 'at-risk', 'CNT-SPEAK-001', '192.168.1.106', '4 mins ago', 2],
          ];
          const stmt = db.prepare("INSERT INTO devices (id, name, type, status, containerId, ip, lastSeen, threats) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
          initialDevices.forEach(d => stmt.run(d));
          stmt.finalize();
        }
      });

      db.get("SELECT COUNT(*) as count FROM alerts", (err, row) => {
        if (row && row.count === 0) {
          const initialAlerts = [
            ['ALT-001', '2025-12-27 14:32:15', 'Smart Lock #1', '2', 'Brute Force Attack', 'high', 'isolated', '45.123.67.89', 'Russia', 'TCP', '22', 'Multiple failed authentication attempts detected from suspicious IP'],
            ['ALT-002', '2025-12-27 14:28:43', 'Smart Bulb #1', '3', 'Anomalous Traffic Pattern', 'medium', 'monitoring', '103.45.21.77', 'China', 'HTTP', '80', 'Unusual outbound data volume detected'],
            ['ALT-003', '2025-12-27 14:15:22', 'Smart Speaker', '6', 'DNS Tunneling Attempt', 'high', 'monitoring', '78.92.156.34', 'Ukraine', 'DNS', '53', 'Suspicious DNS queries pattern detected'],
            ['ALT-004', '2025-12-27 13:58:11', 'Smart Camera #1', '1', 'Port Scan', 'low', 'resolved', '201.67.43.12', 'Brazil', 'TCP', 'Multiple', 'Port scanning activity detected and blocked'],
            ['ALT-005', '2025-12-27 13:45:33', 'Smart Thermostat', '4', 'Unauthorized Access', 'medium', 'resolved', '156.234.89.45', 'India', 'HTTPS', '443', 'Unauthorized API access attempt blocked'],
          ];
          const stmt = db.prepare("INSERT INTO alerts (id, time, device, deviceId, threatType, severity, status, sourceIp, country, protocol, port, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
          initialAlerts.forEach(a => stmt.run(a));
          stmt.finalize();
        }
      });

      resolve();
    });
  });
};

module.exports = { db, initDb };
