const request = require('supertest');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'test-secret';

const createApp = () => {
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());

  const db = new Database(path.join(__dirname, '../test-tasks.db'));

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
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

  const authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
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
      
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ user: { id: user.id, email: user.email }, token });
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

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ user: { id: user.id, email: user.email }, token });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/auth/me', authenticate, (req, res) => {
    res.json(req.user);
  });

  app.post('/api/auth/logout', (req, res) => {
    res.json({ message: 'Logged out successfully' });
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

  return { app, db };
};

describe('Auth API Tests', () => {
  let app, db;

  beforeEach(() => {
    const appData = createApp();
    app = appData.app;
    db = appData.db;
  });

  afterEach(() => {
    if (db) {
      db.close();
    }
  });

  describe('POST /api/auth/register', () => {
    test('should register a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe('test@example.com');
      expect(response.body.token).toBeDefined();
    });

    test('should not register with existing email', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      await request(app).post('/api/auth/register').send(userData);

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Email already exists');
    });

    test('should require email and password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Email and password are required');
    });
  });

  describe('POST /api/auth/login', () => {
    test('should login with valid credentials', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'login@example.com', password: 'password123' });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'password123' });

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe('login@example.com');
      expect(response.body.token).toBeDefined();
    });

    test('should fail with invalid credentials', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com', password: 'password123' });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'wrongpassword' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid email or password');
    });
  });

  describe('GET /api/auth/me', () => {
    test('should return user info with valid token', async () => {
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({ email: 'me@example.com', password: 'password123' });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${registerResponse.body.token}`);

      expect(response.status).toBe(200);
      expect(response.body.email).toBe('me@example.com');
    });

    test('should return 401 without token', async () => {
      const response = await request(app).get('/api/auth/me');
      expect(response.status).toBe(401);
    });
  });
});

describe('Task API Tests (with Auth)', () => {
  let app, db, token;

  beforeEach(async () => {
    const appData = createApp();
    app = appData.app;
    db = appData.db;

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'admin123' });
    
    if (loginResponse.status === 401) {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'admin@example.com', password: 'admin123' });
      
      const retryLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin123' });
      token = retryLogin.body.token;
    } else {
      token = loginResponse.body.token;
    }
  });

  afterEach(() => {
    if (db) {
      db.close();
    }
  });

  describe('Authentication Requirements', () => {
    test('should return 401 without token for GET /api/tasks', async () => {
      const response = await request(app).get('/api/tasks');
      expect(response.status).toBe(401);
    });

    test('should return 401 without token for POST /api/tasks', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test Task' });
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/tasks', () => {
    test('should return empty array when no tasks exist', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);
      
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test('should return only user tasks', async () => {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'User1 Task' });

      const response = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe('User1 Task');
    });
  });

  describe('POST /api/tasks', () => {
    test('should create a task for authenticated user', async () => {
      const newTask = {
        title: 'New Task',
        description: 'New Description',
        priority: 'high'
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send(newTask);

      expect(response.status).toBe(201);
      expect(response.body.title).toBe('New Task');
      expect(response.body.user_id).toBeDefined();
    });
  });

  describe('PUT /api/tasks/:id', () => {
    test('should update own task', async () => {
      const createResponse = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Original Task' });

      const updates = { title: 'Updated Task' };

      const response = await request(app)
        .put(`/api/tasks/${createResponse.body.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updates);

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Task');
    });

    test('should return 404 for other user task', async () => {
      const otherUser = await request(app)
        .post('/api/auth/register')
        .send({ email: 'other@example.com', password: 'password123' });

      const createResponse = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'User1 Task' });

      const response = await request(app)
        .put(`/api/tasks/${createResponse.body.id}`)
        .set('Authorization', `Bearer ${otherUser.body.token}`)
        .send({ title: 'Attempt Update' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    test('should delete own task', async () => {
      const createResponse = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Task to Delete' });

      const response = await request(app)
        .delete(`/api/tasks/${createResponse.body.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
    });

    test('should return 404 for other user task', async () => {
      const otherUser = await request(app)
        .post('/api/auth/register')
        .send({ email: 'delete@example.com', password: 'password123' });

      const createResponse = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'User1 Task' });

      const response = await request(app)
        .delete(`/api/tasks/${createResponse.body.id}`)
        .set('Authorization', `Bearer ${otherUser.body.token}`);

      expect(response.status).toBe(404);
    });
  });
});
