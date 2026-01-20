# Task Manager Application

## Tech
- Frontend: Vue 3, Vite, Pinia, Axios
- Backend: Express.js, SQLite, JWT (jsonwebtoken)
- Auth: bcrypt (password hashing)
- Test: Jest, Vitest, Playwright

## Commands
- `./start.sh` - 起動
- `./test-all.sh` - 全テスト

## Ports
- Frontend: 5173
- Backend: 3001

## API Endpoints

### Auth (認証不要)
- POST   /api/auth/register - ユーザー登録
- POST   /api/auth/login    - ログイン

### Auth (認証必須)
- GET    /api/auth/me       - 自身のユーザー情報
- POST   /api/auth/logout   - ログアウト

### Tasks (認証必須)
- GET    /api/tasks          - 自身のタスク一覧
- GET    /api/tasks/:id      - タスク詳細
- POST   /api/tasks          - タスク作成
- PUT    /api/tasks/:id      - タスク更新
- DELETE /api/tasks/:id      - タスク削除
- PATCH  /api/tasks/:id/toggle - 完了状態切替

## Code Style
- 2-space indent
- Composition API with `<script setup>`
- Coverage: Backend 80%+, Frontend 75%+

## Auth Details
- JWT: Authorization: Bearer <token>
- Password: bcrypt hash (salt rounds: 10)
- Default admin: admin@example.com / admin123
- Tasks isolation: `user_id` column in tasks table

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

## Maintenance Rules

### メモリファイル更新ルール

仕様変更や機能追加があった際は、以下の対応するメモリファイルを更新すること：

| 変更内容 | 更新対象ファイル |
|----------|-----------------|
| プロジェクト全体 | `CLAUDE.md` (ルート) |
| フロントエンド | `frontend/CLAUDE.md` |
| バックエンド | `backend/CLAUDE.md` |
| フロントエンド単体テスト | `frontend/tests/CLAUDE.md` |
| E2Eテスト | `frontend/e2e/CLAUDE.md` |
| バックエンドテスト | `backend/tests/CLAUDE.md` |

**更新タイミング:**
- 新規API追加時
- 技術スタック変更時
- テスト方針変更時
- コマンド追加・変更時
