const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, initDb } = require('./db');
const simulation = require('./simulation');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
});

const PORT = process.env.PORT || 5000;
const SECRET_KEY = 'v-iot-shield-secret-key-2025';

app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../IOT HONEY/dist')));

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
        function (err) {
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

    db.run(`UPDATE devices SET ${setClause} WHERE id = ?`, [...values, req.params.id], function (err) {
        if (err) return res.status(500).json({ message: err.message });
        if (this.changes === 0) return res.status(404).json({ message: 'Device not found' });

        db.get("SELECT * FROM devices WHERE id = ?", [req.params.id], (err, row) => {
            io.emit('device_updated', row);
            res.json(row);
        });
    });
});

app.delete('/api/devices/:id', (req, res) => {
    db.run("DELETE FROM devices WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ message: err.message });
        io.emit('device_deleted', req.params.id);
        res.status(204).send();
    });
});

// Special actions for devices
app.post('/api/devices/:id/patch', (req, res) => {
    const { id } = req.params;
    db.run("UPDATE devices SET status = 'safe', threats = 0 WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ message: err.message });
        db.get("SELECT * FROM devices WHERE id = ?", [id], (err, row) => {
            io.emit('device_updated', row);
            res.json({ success: true, message: `Vulnerabilities fixed for device ${id}` });
        });
    });
});

app.post('/api/devices/:id/isolate', (req, res) => {
    const { id } = req.params;
    db.run("UPDATE devices SET status = 'isolated' WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ message: err.message });
        db.get("SELECT * FROM devices WHERE id = ?", [id], (err, row) => {
            io.emit('device_updated', row);
            res.json({ success: true, message: `Device ${id} isolated` });
        });
    });
});

app.post('/api/devices/:id/restore', (req, res) => {
    const { id } = req.params;
    db.run("UPDATE devices SET status = 'safe', threats = 0 WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ message: err.message });
        db.get("SELECT * FROM devices WHERE id = ?", [id], (err, row) => {
            io.emit('device_updated', row);
            res.json({ success: true, message: `Device ${id} restored` });
        });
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
        function (err) {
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

    db.run(`UPDATE alerts SET ${setClause} WHERE id = ?`, [...values, req.params.id], function (err) {
        if (err) return res.status(500).json({ message: err.message });

        db.get("SELECT * FROM alerts WHERE id = ?", [req.params.id], (err, row) => {
            io.emit('alert_updated', row);
            res.json(row);
        });
    });
});

// --- Stats and Analytics ---
app.get('/api/stats', (req, res) => {
    db.get("SELECT COUNT(*) as totalAlerts FROM alerts", (err, alertRow) => {
        db.get("SELECT COUNT(*) as devicesAtRisk FROM devices WHERE status = 'at-risk'", (err, riskRow) => {
            db.get("SELECT COUNT(*) as isolatedDevices FROM devices WHERE status = 'isolated'", (err, isolatedRow) => {
                res.json({
                    totalAlerts: alertRow ? alertRow.totalAlerts : 0,
                    devicesAtRisk: riskRow ? riskRow.devicesAtRisk : 0,
                    isolatedDevices: isolatedRow ? isolatedRow.isolatedDevices : 0,
                    aiThreatLevel: 'MEDIUM',
                });
            });
        });
    });
});

app.get('/api/stats/dashboard', (req, res) => {
    db.get("SELECT COUNT(*) as totalAlerts FROM alerts", (err, alertRow) => {
        db.get("SELECT COUNT(*) as devicesAtRisk FROM devices WHERE status = 'at-risk'", (err, riskRow) => {
            db.get("SELECT COUNT(*) as isolatedDevices FROM devices WHERE status = 'isolated'", (err, isolatedRow) => {
                let aiThreatLevel = 'LOW';
                if (alertRow && alertRow.totalAlerts > 10) aiThreatLevel = 'MEDIUM';
                if (alertRow && alertRow.totalAlerts > 20) aiThreatLevel = 'HIGH';

                res.json({
                    totalAlerts: alertRow ? alertRow.totalAlerts : 0,
                    devicesAtRisk: riskRow ? riskRow.devicesAtRisk : 0,
                    isolatedDevices: isolatedRow ? isolatedRow.isolatedDevices : 0,
                    aiThreatLevel,
                });
            });
        });
    });
});

app.get('/api/stats/ai-detection', (req, res) => {
    const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'];
    const normalBehavior = hours.map(h => ({ time: h, value: 40 + Math.random() * 20 }));
    const currentBehavior = hours.map(h => ({ time: h, value: 40 + Math.random() * 60 }));
    res.json({ normalBehavior, currentBehavior });
});

app.get('/api/stats/network', (req, res) => {
    db.all("SELECT country, COUNT(*) as attacks FROM alerts GROUP BY country ORDER BY attacks DESC", (err, countryRows) => {
        db.all("SELECT protocol, COUNT(*) as value FROM alerts GROUP BY protocol", (err, protocolRows) => {
            db.all("SELECT port, COUNT(*) as value FROM alerts GROUP BY port", (err, portRows) => {

                const total = countryRows ? countryRows.reduce((acc, row) => acc + row.attacks, 0) : 0;
                const attacksByCountry = countryRows ? countryRows.map(r => ({
                    country: r.country,
                    attacks: r.attacks,
                    percentage: total > 0 ? Math.round((r.attacks / total) * 100) : 0
                })) : [];

                const protocolColors = { 'TCP': '#00E5FF', 'UDP': '#00E676', 'HTTP': '#FFC107', 'DNS': '#FF3D57', 'HTTPS': '#9C27B0' };
                const protocolUsage = protocolRows ? protocolRows.map(r => ({
                    protocol: r.protocol,
                    value: r.value,
                    color: protocolColors[r.protocol] || '#9E9E9E'
                })) : [];

                const portDistribution = portRows ? portRows.map(r => ({
                    port: r.port,
                    value: r.value
                })) : [];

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
    db.run("INSERT INTO messages (text, sender, timestamp) VALUES (?, ?, ?)", [text, sender, timestamp], function (err) {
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

// --- Ollama Integration ---
app.post('/api/chat', async (req, res) => {
    try {
        const { message, history } = req.body;
        
        if (!message) {
            return res.status(400).json({ result: "Protocol error: Message content is required." });
        }

        console.log(`[AI] Processing message: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`);

        // Get current state from DB for the prompt - limiting to relevant data
        db.all("SELECT name, type, status, ip, threats FROM devices LIMIT 10", [], (err, devices) => {
            if (err) console.error("[DB Error] Devices:", err);
            
            db.all("SELECT time, device, threatType, severity FROM alerts ORDER BY time DESC LIMIT 5", [], async (err, alerts) => {
                if (err) console.error("[DB Error] Alerts:", err);
                
                const systemPrompt = `
You are an Agentic AI Security Orchestrator for an IoT security system.
CURRENT SYSTEM STATE:
Devices: ${JSON.stringify(devices || [])}
Recent Alerts: ${JSON.stringify(alerts || [])}

MANDATORY OUTPUT FORMAT for threat decisions:
Threat Confidence: [Low/Medium/High]
Actions Taken: [List]
Actions Not Taken: [List]
Reasoning: [Justification]

If no threat is discussed, respond normally as the NetSage Orchestrator.
`;

                const chatPrompt = `
User Message: ${message}
Conversation History: ${JSON.stringify((history || []).slice(-3))}

Provide your response.
`;

                try {
                    console.log("[AI] Sending request to Ollama...");
                    const response = await fetch('http://localhost:11434/api/generate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            model: 'tinyllama',
                            prompt: systemPrompt + "\n" + chatPrompt,
                            stream: false
                        }),
                        signal: AbortSignal.timeout(20000) // Increased to 20 second timeout
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error(`[AI Error] Ollama returned status ${response.status}:`, errorText);
                        return res.status(500).json({ 
                            result: "The AI unit is currently overwhelmed. Falling back to local security protocols.",
                            error: `Ollama error ${response.status}`
                        });
                    }

                    const data = await response.json();
                    const aiResponse = data.response ? data.response.trim() : "";
                    
                    console.log("[AI] Response received from Ollama. Length:", aiResponse.length);
                    
                    if (!aiResponse) {
                        console.warn("[AI Warning] Ollama returned an empty response string.");
                        return res.json({ result: "I am analyzing the data, but the response was empty. Please try rephrasing your request." });
                    }

                    res.json({ result: aiResponse });
                } catch (error) {
                    console.error("[AI Exception] Error during Ollama communication:", error.message);
                    const errorMessage = error.name === 'TimeoutError' 
                        ? "AI neural link timed out. System is busy." 
                        : "Connection to AI unit lost. System falling back to local protocols.";
                    res.status(500).json({ result: errorMessage, error: error.message });
                }
            });
        });
    } catch (routeError) {
        console.error("[Route Error] /api/chat:", routeError);
        res.status(500).json({ result: "Internal system error in the AI gateway." });
    }
});

app.post('/api/simulate/ollama', async (req, res) => {
    const { scenarioId } = req.body;
    const scenario = simulation.getScenarioDetail(scenarioId);

    if (!scenario) {
        return res.status(404).json({ error: "Scenario not found" });
    }

    const systemPrompt = `
You are an Agentic AI Security Orchestrator operating inside an IoT security system (GuardianMesh, NetSage, NeighborShield).
Your goals are:
- Protect IoT devices with minimal disruption
- Use deception and canary tokens to confirm malicious intent
- Escalate actions only when confidence is high
- Preserve user privacy
- Act autonomously and explain decisions clearly

MANDATORY OUTPUT FORMAT:
Threat Confidence: [Low/Medium/High]
Actions Taken: [List of actions]
Actions Not Taken: [List of actions]
Reasoning: [Short justification]

Do not invent data. Do not use code. Do not overreact.
`;

    const prompt = `
SCENARIO: ${scenario.name}
DESCRIPTION: ${scenario.description}

Simulate agent reasoning and response following the mandatory format. Provide the internal agent orchestration steps (Perception, Context, Reasoning, Action) before the final verdict.
`;

    try {
        console.log(`[Simulation] Running scenario: ${scenario.name}`);
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'tinyllama',
                prompt: systemPrompt + "\n" + prompt,
                stream: false
            }),
            signal: AbortSignal.timeout(30000) // 30 second timeout for simulations
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error(`[Simulation Error] Ollama status ${response.status}:`, errorData);
            return res.status(500).json({ error: errorData.error, result: "Simulation engine reported an internal error." });
        }

        const data = await response.json();
        const aiResponse = data.response ? data.response.trim() : "";
        console.log(`[Simulation] Response received. Length: ${aiResponse.length}`);
        
        res.json({ result: aiResponse || "Simulation completed with no textual output. The AI might be still processing background patterns." });
    } catch (error) {
        console.error("[Simulation Exception] Error during Ollama communication:", error.message);
        const errorMessage = error.name === 'TimeoutError' ? "Simulation timed out." : "Orchestration failed due to connection loss.";
        res.status(500).json({ error: error.message, result: errorMessage });
    }
});

// Simulation Endpoints
app.get('/api/simulate', (req, res) => {
    res.json(simulation.getScenarios());
});

app.get('/api/simulate/:id', (req, res) => {
    const scenario = simulation.getScenarioDetail(req.params.id);
    if (scenario) {
        res.json(scenario);
    } else {
        res.status(404).json({ error: "Scenario not found" });
    }
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../IOT PRIYANSH/dist/index.html'));
});

// Initialize DB and start server
initDb().then(() => {
    server.listen(PORT, () => {
        console.log(`Backend server running at http://localhost:${PORT}`);
    });
});

io.on('connection', (socket) => {
    console.log('Client connected to V-IOT SHIELD WebSocket');
    socket.on('disconnect', () => console.log('Client disconnected'));
});
