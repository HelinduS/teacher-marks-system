# Teacher Subject Selection and Marks Entry (Web View)

## Project Overview

This project is a minimal web-based system where teachers can select students’ subjects and assign marks. It demonstrates a full-stack setup with **React frontend** and **Node.js + Express backend**, using **PostgreSQL (Supabase)** for data storage.  

Teachers can:

- Register and login (JWT authentication)
- Assign or update marks for students per subject

---

## 1. Approach

**Frontend (React):**

- Login page for teacher authentication
- Dashboard displaying:
  - Subject dropdown (automatically loads existing marks when changed)
  - List of students with mark input fields
  - Table/input form for entering or editing marks
- State management using React hooks
- Communicates with backend via REST APIs

**Backend (Node.js + Express + PostgreSQL/Supabase):**

- REST APIs:
  - `POST /register` – register teacher
  - `POST /login` – login and get JWT
  - `GET /students` – list students
  - `GET /subjects` – list subjects
  - `GET /marks?subjectId=<id>` – get existing marks for a subject (requires auth)
  - `POST /marks` – save or update marks (requires auth)
  - `GET /health` – server health check
- JWT authentication for secured endpoints
- Bcrypt for password hashing
- PostgreSQL tables (in `teacher_marks` schema):
  - `teachers(id, username, password_hash)`
  - `students(id, name)`
  - `subjects(id, name)`
  - `marks(id, student_id, subject_id, score)` with unique constraint on `(student_id, subject_id)`

**Workflow:**

1. Teacher logs in → receives JWT
2. Selects a subject → automatically loads existing marks for that subject (if any)
3. Views/edits marks in the table → submits → backend inserts/updates marks in DB
4. Can switch between subjects to view/edit different subject marks

**Design Philosophy:**  
Minimal and functional, focusing on core features and simplicity for easy explanation in an interview.

---

## 2. Solution Design

**Architecture:**

**Backend Endpoints:**

| Method | Endpoint  | Description                     | Auth Required |
|--------|-----------|---------------------------------|---------------|
| POST   | /register | Register a new teacher          | No            |
| POST   | /login    | Login teacher and get JWT       | No            |
| GET    | /students | Get list of students            | Yes           |
| GET    | /subjects | Get list of subjects            | Yes           |
| POST   | /marks    | Save/update marks               | Yes           |
| GET    | /health   | Server health check             | No            |

**Frontend Components:**

- `LoginForm` – handles login and stores JWT
- `Dashboard` – main interface
- `SubjectSelector` – dropdown to pick subject
- `StudentMarksTable` – table showing students and input for scores

---

## 3. AI Tools Used

- **ChatGPT**  
  - Prompt used:
  Generate a minimal Node.js + Express backend for a teacher marks system.
	•	Tables: teachers, students, subjects, marks
	•	Include JWT auth for teacher login
	•	Include endpoints for: register, login, get students, get subjects, save marks
	•	PostgreSQL database
	•	Minimal but functional, suitable for demo

- **GitHub Copilot**  
  - Assisted with boilerplate for React components and iterative backend queries.

---

## 4. Running the Project

### Backend

### Backend

1. Navigate to backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables (create `.env` file):

```bash
# Database connection string (replace with your Supabase URL)
DATABASE_URL=postgresql://username:password@host:port/database?schema=teacher_marks

# JWT secret (use a strong random string)
JWT_SECRET=your_jwt_secret_here
```

4. Start the backend server:

```bash
npm start
```

The backend will run on `http://localhost:5001`

### Frontend

1. Open a new terminal and navigate to frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The frontend will run on `http://localhost:3000`

### Database Setup

1. Create a PostgreSQL database (Supabase recommended)
2. Create the `teacher_marks` schema
3. Run the following SQL to create tables:

```sql
-- Create schema
CREATE SCHEMA teacher_marks;

-- Teachers table
CREATE TABLE teacher_marks.teachers (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL
);

-- Students table
CREATE TABLE teacher_marks.students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

-- Subjects table
CREATE TABLE teacher_marks.subjects (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

-- Marks table
CREATE TABLE teacher_marks.marks (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES teacher_marks.students(id),
  subject_id INTEGER REFERENCES teacher_marks.subjects(id),
  score DECIMAL(5,2),
  UNIQUE(student_id, subject_id)
);

-- Insert sample data
INSERT INTO teacher_marks.students (name) VALUES
  ('Alice Johnson'),
  ('Bob Smith'),
  ('Charlie Brown'),
  ('Diana Wilson');

INSERT INTO teacher_marks.subjects (name) VALUES
  ('Mathematics'),
  ('English'),
  ('Science'),
  ('History');
```

### Usage

1. Open `http://localhost:3000` in your browser
2. Register a new teacher account or login with existing credentials
3. Select a subject from the dropdown
4. Enter marks for each student (0-100)
5. Click "Submit Marks" to save

The application will automatically load existing marks when you switch between subjects.