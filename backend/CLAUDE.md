# Backend - Express.js + SQLite + JWT

## Tech
- Express.js, better-sqlite3
- JWT (jsonwebtoken) for authentication
- bcrypt for password hashing

## Commands
- `npm run dev` - 開発サーバー (port 3001)
- `npm test` - テスト

## Environment Variables
- `JWT_SECRET` - JWT署名用シークレット（デフォルト: 'change-me-secret'）
- `JWT_EXPIRES_IN` - JWT有効期限（デフォルト: '7d'）
- `DEFAULT_ADMIN_PASSWORD` - 初期管理者パスワード（デフォルト: 'admin123'）

## Admin Terminal
- WebSocket: `GET /ws/terminal` (JWT必須、管理者のみ、最大2セッション)
- 設定API:
  - `GET /api/terminal/config` - 接続設定取得
  - `POST /api/terminal/config` - 初期設定作成
  - `PUT /api/terminal/config` - 設定更新
- ログエクスポート:
  - `GET /api/terminal/logs/export?from=...&to=...` - JSONL出力
- `users.is_admin` で管理者判定
- 操作ログは `terminal_sessions` / `terminal_logs` に保存

## API
### Auth (認証不要)
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン

### Auth (認証必須)
- `GET /api/auth/me` - ユーザー情報取得
- `POST /api/auth/logout` - ログアウト

### Tasks (認証必須: Bearer token)
- `GET /api/tasks` - ユーザーのタスク一覧
- `GET /api/tasks/:id` - タスク詳細
- `POST /api/tasks` - タスク作成
- `PUT /api/tasks/:id` - タスク更新
- `DELETE /api/tasks/:id` - タスク削除
- `PATCH /api/tasks/:id/toggle` - 完了状態切替

## Database Schema
- `users` - ユーザーテーブル（id, email, password_hash, is_admin, created_at, updated_at）
- `tasks` - タスクテーブル（id, title, description, priority, due_date, completed, created_at, updated_at, user_id）
- `terminal_config` - ターミナル接続設定（host, port, username, auth_type, password_plain）
- `terminal_sessions` - ターミナルセッション（user_id, host, started_at, ended_at）
- `terminal_logs` - ターミナル操作ログ（session_id, direction, payload, ts）

## Middleware
- `authenticate` - JWT認証ミドルウェア
  - Authorization: Bearer <token> が必要
  - req.user = { id, email } をセット
