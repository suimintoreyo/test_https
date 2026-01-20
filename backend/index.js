const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const path = require('path');
const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const { Client: SSHClient } = require('ssh2');
require('dotenv').config();

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

app.use(cors({
  origin: 'http://localhost:5173',
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Disposition']
}));
app.use(bodyParser.json());

const db = new Database(path.join(__dirname, 'tasks.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
    due_date DATE,
    completed BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS terminal_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    host TEXT NOT NULL,
    port INTEGER NOT NULL,
    username TEXT NOT NULL,
    auth_type TEXT NOT NULL,
    password_plain TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS terminal_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    host TEXT NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS terminal_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    direction TEXT NOT NULL,
    payload TEXT NOT NULL,
    ts DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const tasksTableInfo = db.pragma('table_info(tasks)');
const hasUserIdColumn = tasksTableInfo.some(col => col.name === 'user_id');
if (!hasUserIdColumn) {
  db.exec('ALTER TABLE tasks ADD COLUMN user_id INTEGER');
}

const usersTableInfo = db.pragma('table_info(users)');
const hasIsAdminColumn = usersTableInfo.some(col => col.name === 'is_admin');
if (!hasIsAdminColumn) {
  db.exec('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0');
}

const adminUser = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@example.com');
let adminUserId;
if (!adminUser) {
  const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
  const passwordHash = bcrypt.hashSync(defaultPassword, 10);
  const result = db.prepare('INSERT INTO users (email, password_hash, is_admin) VALUES (?, ?, 1)').run('admin@example.com', passwordHash);
  adminUserId = result.lastInsertRowid;
} else {
  adminUserId = adminUser.id;
}

db.prepare('UPDATE tasks SET user_id = ? WHERE user_id IS NULL').run(adminUserId);
db.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').run(adminUserId);

const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, email, is_admin FROM users WHERE id = ?').get(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    req.user = { id: user.id, email: user.email, is_admin: user.is_admin === 1 };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const result = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, passwordHash);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    
    const token = jwt.sign({ id: user.id, email: user.email, is_admin: user.is_admin === 1 }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ user: { id: user.id, email: user.email, is_admin: user.is_admin === 1 }, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const validPassword = bcrypt.compareSync(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, is_admin: user.is_admin === 1 }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ user: { id: user.id, email: user.email, is_admin: user.is_admin === 1 }, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const user = db.prepare('SELECT id, email, is_admin FROM users WHERE id = ?').get(req.user.id);
  res.json({ id: user.id, email: user.email, is_admin: user.is_admin === 1 });
});

const requireAdmin = (req, res, next) => {
  if (!req.user?.is_admin) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};

const getTerminalConfig = () => db.prepare('SELECT * FROM terminal_config WHERE id = 1').get();

const upsertTerminalConfig = ({ host, port, username, auth_type, password_plain }) => {
  const exists = getTerminalConfig();
  if (exists) {
    db.prepare(`
      UPDATE terminal_config
      SET host = ?, port = ?, username = ?, auth_type = ?, password_plain = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(host, port, username, auth_type, password_plain || null);
    return getTerminalConfig();
  }

  db.prepare(`
    INSERT INTO terminal_config (id, host, port, username, auth_type, password_plain)
    VALUES (1, ?, ?, ?, ?, ?)
  `).run(host, port, username, auth_type, password_plain || null);

  return getTerminalConfig();
};

const insertTerminalSession = (userId, host) => {
  const result = db.prepare(`
    INSERT INTO terminal_sessions (user_id, host)
    VALUES (?, ?)
  `).run(userId, host);
  return result.lastInsertRowid;
};

const endTerminalSession = (sessionId) => {
  db.prepare('UPDATE terminal_sessions SET ended_at = CURRENT_TIMESTAMP WHERE id = ? AND ended_at IS NULL').run(sessionId);
};

const insertTerminalLog = (sessionId, direction, payload) => {
  db.prepare(`
    INSERT INTO terminal_logs (session_id, direction, payload)
    VALUES (?, ?, ?)
  `).run(sessionId, direction, payload);
};

const getActiveSessionCount = (userId) => db.prepare(`
  SELECT COUNT(*) as count
  FROM terminal_sessions
  WHERE user_id = ? AND ended_at IS NULL
`).get(userId).count;

app.post('/api/auth/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

app.get('/api/terminal/config', authenticate, requireAdmin, (req, res) => {
  const config = getTerminalConfig();
  if (!config) {
    return res.json(null);
  }
  res.json({
    host: config.host,
    port: config.port,
    username: config.username,
    auth_type: config.auth_type,
    has_password: Boolean(config.password_plain)
  });
});

app.post('/api/terminal/config', authenticate, requireAdmin, (req, res) => {
  try {
    const { host, port, username, password_plain } = req.body;
    const portNumber = Number(port);
    if (!host || !port || !username || !password_plain) {
      return res.status(400).json({ error: 'host, port, username, password_plain are required' });
    }
    if (!Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
      return res.status(400).json({ error: 'port must be a valid number' });
    }
    const config = upsertTerminalConfig({
      host,
      port: portNumber,
      username,
      auth_type: 'password',
      password_plain
    });
    res.json({
      host: config.host,
      port: config.port,
      username: config.username,
      auth_type: config.auth_type,
      has_password: Boolean(config.password_plain)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/terminal/config', authenticate, requireAdmin, (req, res) => {
  try {
    const { host, port, username, password_plain } = req.body;
    const portNumber = Number(port);
    if (!host || !port || !username) {
      return res.status(400).json({ error: 'host, port, username are required' });
    }
    if (!Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
      return res.status(400).json({ error: 'port must be a valid number' });
    }
    const existing = getTerminalConfig();
    const password = password_plain || existing?.password_plain || null;
    if (!password) {
      return res.status(400).json({ error: 'password_plain is required for first setup' });
    }
    const config = upsertTerminalConfig({
      host,
      port: portNumber,
      username,
      auth_type: 'password',
      password_plain: password
    });
    res.json({
      host: config.host,
      port: config.port,
      username: config.username,
      auth_type: config.auth_type,
      has_password: Boolean(config.password_plain)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/terminal/logs/export', authenticate, requireAdmin, (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to are required' });
    }
    const rows = db.prepare(`
      SELECT terminal_logs.ts, terminal_logs.direction, terminal_logs.payload, terminal_sessions.user_id
      FROM terminal_logs
      JOIN terminal_sessions ON terminal_sessions.id = terminal_logs.session_id
      WHERE terminal_logs.ts BETWEEN ? AND ?
      ORDER BY terminal_logs.ts ASC
    `).all(from, to);

    const jsonl = rows.map(row => JSON.stringify(row)).join('\n');
    const filename = `terminal-logs-${from}-to-${to}.jsonl`;

    res.setHeader('Content-Type', 'application/x-ndjson');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(jsonl);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/tasks', authenticate, (req, res) => {
  try {
    const { status, priority, dueDate } = req.query;
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [req.user.id];

    if (status === 'completed') {
      query += ' AND completed = 1';
    } else if (status === 'pending') {
      query += ' AND completed = 0';
    }

    if (priority && priority !== 'all') {
      query += ' AND priority = ?';
      params.push(priority);
    }

    if (dueDate) {
      if (dueDate === 'overdue') {
        query += ' AND due_date < date("now") AND completed = 0';
      } else if (dueDate === 'today') {
        query += ' AND due_date = date("now")';
      } else if (dueDate === 'upcoming') {
        query += ' AND due_date > date("now")';
      }
    }

    query += ' ORDER BY created_at DESC';

    const tasks = db.prepare(query).all(...params);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/tasks/:id', authenticate, (req, res) => {
  try {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks', authenticate, (req, res) => {
  try {
    const { title, description, priority, due_date } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = db.prepare(`
      INSERT INTO tasks (title, description, priority, due_date, user_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(title, description || null, priority || 'medium', due_date || null, req.user.id);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/tasks/:id', authenticate, (req, res) => {
  try {
    const { title, description, priority, due_date, completed } = req.body;
    
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, priority = ?, due_date = ?, completed = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(
      title ?? task.title,
      description ?? task.description,
      priority ?? task.priority,
      due_date ?? task.due_date,
      completed ?? task.completed,
      req.params.id,
      req.user.id
    );

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/tasks/:id', authenticate, (req, res) => {
  try {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/tasks/:id/toggle', authenticate, (req, res) => {
  try {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const newCompleted = task.completed ? 0 : 1;
    
    db.prepare(`
      UPDATE tasks 
      SET completed = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(newCompleted, req.params.id, req.user.id);

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const wss = new WebSocketServer({ server, path: '/ws/terminal' });

const parseTokenFromRequest = (req) => {
  const url = new URL(req.url, 'http://localhost');
  const token = url.searchParams.get('token');
  if (token) {
    return token;
  }
  const authHeader = req.headers['sec-websocket-protocol'];
  if (!authHeader) {
    return null;
  }
  return authHeader.split(',')[0]?.trim() || null;
};

const sendWsError = (ws, message) => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'error', message }));
  }
};

wss.on('connection', (ws, req) => {
  const token = parseTokenFromRequest(req);
  if (!token) {
    ws.close(1008, 'Unauthorized');
    return;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    ws.close(1008, 'Invalid token');
    return;
  }

  const user = db.prepare('SELECT id, email, is_admin FROM users WHERE id = ?').get(decoded.id);
  if (!user || user.is_admin !== 1) {
    ws.close(1008, 'Forbidden');
    return;
  }

  const config = getTerminalConfig();
  if (!config) {
    sendWsError(ws, 'Terminal config missing');
    ws.close(1011, 'Config missing');
    return;
  }

  if (getActiveSessionCount(user.id) >= 2) {
    sendWsError(ws, 'Too many active sessions');
    ws.close(1011, 'Session limit reached');
    return;
  }

  const sessionId = insertTerminalSession(user.id, config.host);
  let sshConn;
  let shellStream;

  let closed = false;
  const closeAll = () => {
    if (closed) {
      return;
    }
    closed = true;
    if (shellStream) {
      shellStream.end();
    }
    if (sshConn) {
      sshConn.end();
    }
    endTerminalSession(sessionId);
  };

  sshConn = new SSHClient();
  sshConn.on('ready', () => {
    sshConn.shell({ term: 'xterm-color', cols: 120, rows: 30 }, (err, stream) => {
      if (err) {
        sendWsError(ws, 'Failed to start shell');
        closeAll();
        ws.close(1011, 'Shell error');
        return;
      }
      shellStream = stream;
      const handleOutput = (data) => {
        const payload = data.toString('utf8');
        insertTerminalLog(sessionId, 'output', payload);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'output', data: payload }));
        }
      };

      stream.on('data', handleOutput);
      if (stream.stderr) {
        stream.stderr.on('data', handleOutput);
      }
    });
  });

  sshConn.on('error', () => {
    sendWsError(ws, 'SSH connection failed');
    closeAll();
    ws.close(1011, 'SSH error');
  });

  sshConn.on('close', () => {
    closeAll();
    if (ws.readyState === WebSocket.OPEN) {
      ws.close(1000, 'SSH closed');
    }
  });

  sshConn.connect({
    host: config.host,
    port: Number(config.port),
    username: config.username,
    password: config.password_plain,
    readyTimeout: 20000
  });

  ws.on('message', (message) => {
    if (!shellStream) {
      return;
    }
    let payload = null;
    try {
      const parsed = JSON.parse(message.toString());
      payload = parsed.data;
      if (parsed.type === 'resize') {
        shellStream.setWindow(parsed.rows || 30, parsed.cols || 120, 0, 0);
        return;
      }
    } catch (error) {
      payload = message.toString();
    }
    if (typeof payload !== 'string') {
      return;
    }
    insertTerminalLog(sessionId, 'input', payload);
    shellStream.write(payload);
  });

  ws.on('close', () => {
    closeAll();
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
