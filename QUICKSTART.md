# Quick Start Guide

## 1. Start the Application

### Option 1: Using the startup script (Recommended)
```bash
./start.sh
```
This will start both the backend and frontend servers simultaneously.

### Option 2: Manual startup

Terminal 1 - Start Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Start Frontend:
```bash
cd frontend
npm run dev
```

## 2. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api/tasks

## 3. Using the Application

### Creating a Task
1. Fill in the task form at the top of the page
2. Title is required, other fields are optional
3. Click "作成" (Create) button

### Managing Tasks
- **Complete task**: Click the checkbox next to a task
- **Edit task**: Click the pencil icon
- **Delete task**: Click the trash icon

### Filtering Tasks
Use the filter dropdowns to filter tasks by:
- **Status**: All, Pending, Completed
- **Priority**: All, High, Medium, Low
- **Due Date**: All, Overdue, Today, Upcoming

## 4. Testing the API

You can test the backend API directly:

```bash
# Get all tasks
curl http://localhost:3001/api/tasks

# Create a new task
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Sample task","priority":"high","due_date":"2024-01-20"}'

# Update a task (replace 1 with actual task ID)
curl -X PUT http://localhost:3001/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated task"}'

# Delete a task (replace 1 with actual task ID)
curl -X DELETE http://localhost:3001/api/tasks/1

# Toggle task completion (replace 1 with actual task ID)
curl -X PATCH http://localhost:3001/api/tasks/1/toggle
```

## 5. Stopping the Application

- If using the startup script: Press `Ctrl+C`
- If running manually: Press `Ctrl+C` in both terminal windows

## Troubleshooting

**Backend won't start?**
- Make sure port 3001 is not in use
- Check that you're in the backend directory

**Frontend won't start?**
- Make sure port 5173 is not in use
- Check that you're in the frontend directory

**Can't connect to API?**
- Ensure the backend server is running
- Check the browser console for CORS errors
- Verify the API URL in `frontend/src/stores/task.js`

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Uses Vite HMR
```

### Building for Production
```bash
cd frontend
npm run build  # Creates dist/ directory
```

## 6. Running Tests

### Run All Tests
```bash
./test-all.sh  # Runs backend, frontend, and E2E tests
```

### Backend Tests
```bash
cd backend
npm test  # Jest + Supertest
```

### Frontend Unit Tests
```bash
cd frontend
npm test  # Vitest + Vue Test Utils
npm run test:ui  # UI mode
```

### E2E Tests
```bash
cd frontend
npm run test:e2e  # Playwright
npm run test:e2e:ui  # UI mode
```

## 7. Coverage Reports

- **Backend**: `backend/coverage/` (Jest coverage)
- **Frontend**: `frontend/coverage/` (Vitest coverage)
- **E2E**: `frontend/playwright-report/` (Playwright HTML report)

## Project Structure

```
├── backend/
│   ├── index.js          # Express server with API endpoints
│   ├── tasks.db          # SQLite database (auto-generated)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Vue components
│   │   ├── stores/       # Pinia stores
│   │   ├── App.vue       # Root component
│   │   └── main.js       # Entry point
│   ├── dist/             # Build output
│   └── package.json
├── start.sh              # Startup script
└── README.md             # Detailed documentation
```
