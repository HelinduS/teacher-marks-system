const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = process.env.JWT_SECRET || 'secretkey';

// Test database connection on startup
const testDbConnection = async () => {
  try {
    await pool.query('SELECT NOW()');
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
};

// Register teacher
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username & password required' });
  if (String(password).length < 4) return res.status(400).json({ message: 'Password must be at least 4 characters' });

  try {
    const existing = await pool.query('SELECT id FROM teacher_marks.teachers WHERE username = $1', [username.trim()]);
    if (existing.rows.length > 0) return res.status(409).json({ message: 'Username already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO teacher_marks.teachers (username, password_hash) VALUES ($1, $2)', [username.trim(), passwordHash]);
    res.status(201).json({ message: 'Teacher registered successfully' });
  } catch {
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username & password required' });

  try {
    const { rows } = await pool.query('SELECT id, password_hash FROM teacher_marks.teachers WHERE username = $1', [username.trim()]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ teacherId: user.id }, SECRET, { expiresIn: '8h' });
    res.json({ token });
  } catch {
    res.status(500).json({ message: 'Login failed' });
  }
});

// Auth middleware
const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(403).json({ message: 'Unauthorized' });
  }
};

// Get students & subjects
app.get('/students', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name FROM teacher_marks.students ORDER BY id ASC');
  res.json(rows);
});

app.get('/subjects', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name FROM teacher_marks.subjects ORDER BY id ASC');
  res.json(rows);
});

// Get marks for a subject
app.get('/marks', auth, async (req, res) => {
  const { subjectId } = req.query;
  if (!subjectId) return res.status(400).json({ message: 'subjectId required' });

  try {
    const { rows } = await pool.query(
      'SELECT student_id, score FROM teacher_marks.marks WHERE subject_id = $1',
      [parseInt(subjectId, 10)]
    );
    
    // Convert to object format for frontend
    const marksObj = {};
    rows.forEach(row => {
      marksObj[row.student_id] = row.score;
    });
    
    res.json(marksObj);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching marks', error: error.message });
  }
});

// Save marks
app.post('/marks', auth, async (req, res) => {
  const { subjectId, marks } = req.body;
  if (!subjectId || !Array.isArray(marks)) return res.status(400).json({ message: 'subjectId & marks required' });

  try {
    console.log('Saving marks for subject:', subjectId, 'marks:', marks);
    for (const m of marks) {
      if (!m.studentId || m.score == null) continue;

      const studentId = parseInt(m.studentId, 10);
      const subjId = parseInt(subjectId, 10);
      const score = parseFloat(m.score);

      console.log(`Inserting: student=${studentId}, subject=${subjId}, score=${score}`);

      await pool.query(
        `INSERT INTO teacher_marks.marks (student_id, subject_id, score)
         VALUES ($1, $2, $3)
         ON CONFLICT (student_id, subject_id)
         DO UPDATE SET score = EXCLUDED.score`,
        [studentId, subjId, score]
      );
    }
    res.json({ message: 'Saved' });
  } catch (error) {
    console.error('Error saving marks:', error);
    res.status(500).json({ message: 'Error saving marks', error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5001;

// Start server
const startServer = async () => {
  const dbConnected = await testDbConnection();
  if (!dbConnected) {
    console.error('Cannot start server: Database connection failed');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();