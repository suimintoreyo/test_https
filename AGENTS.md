# AGENTS.md - OpenAI Codex Instructions

## Primary Reference
This project uses **CLAUDE.md** as the authoritative source for project rules and context.
Please read CLAUDE.md for complete project guidelines.

---

## Project Overview
Task Manager Application - Vue 3 + Vite + Express.js + SQLite fullstack web app.

## Quick Commands

### Development
```bash
./start.sh              # Start both frontend and backend
cd backend && npm run dev   # Backend only (port 3001)
cd frontend && npm run dev  # Frontend only (port 5173)
```

### Testing
```bash
./test-all.sh           # Run all tests
cd backend && npm test  # Backend tests (Jest)
cd frontend && npm test # Frontend unit tests (Vitest)
cd frontend && npm run test:e2e  # E2E tests (Playwright)
```

### Build
```bash
cd frontend && npm run build  # Production build
```

## Project Structure
```
frontend/     - Vue 3 + Vite + Pinia
backend/      - Express.js + SQLite
start.sh      - Startup script
test-all.sh   - Test runner
```

## API Endpoints
- GET    /api/tasks          - List tasks (filters: status, priority, dueDate)
- POST   /api/tasks          - Create task
- PUT    /api/tasks/:id      - Update task
- DELETE /api/tasks/:id      - Delete task
- PATCH  /api/tasks/:id/toggle - Toggle completion

## Code Standards
- 2-space indentation
- Vue 3 Composition API with `<script setup>`
- Pinia for state management
- Test coverage: Backend 80%+, Frontend 75%+

---

## Context Files (作業内容に応じて参照)

| 作業内容 | 参照ファイル |
|----------|--------------|
| フロントエンド開発 | `frontend/CLAUDE.md` |
| バックエンド開発 | `backend/CLAUDE.md` |
| フロントエンド単体テスト | `frontend/tests/CLAUDE.md` |
| E2Eテスト | `frontend/e2e/CLAUDE.md` |
| バックエンドテスト | `backend/tests/CLAUDE.md` |

---

**Note**: For comprehensive project context and coding standards, always refer to CLAUDE.md.
