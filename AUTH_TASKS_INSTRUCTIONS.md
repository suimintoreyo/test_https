# 作業指示書: ログイン機能 + タスクのユーザー別DB保存

この指示書は、GLM が実作業者として実装するための詳細な手順です。

## 目的
- ログイン機能を追加し、ユーザーごとにタスクを分離保存する。
- 現状の SQLite 永続化を維持しつつ、`tasks.user_id` でユーザー境界を保証する。

## 前提 (この指示書の採用方針)
- 認証方式は JWT (Authorization: Bearer) を使用する。
- パスワードは `bcrypt` でハッシュ化する。
- ログイン・登録の両方を提供する。
- 既存の `tasks` は「初期ユーザー」に割り当てる。

※上記が要件と異なる場合は、作業開始前に仕様差分を整理してから着手する。

## 現状確認ポイント
- 既存タスクは `backend/index.js` の SQLite に保存済みである。
- 既存の API は認証不要で、誰でも `GET /api/tasks` へアクセスできる。
- フロントは `frontend/src/stores/task.js` で API を直叩きしている。

---

## 実装方針 (概要)
1. DB に `users` テーブルを追加し、`tasks.user_id` を追加する。
2. 認証エンドポイントを追加し、JWT を発行する。
3. 認可ミドルウェアで `tasks` API を保護する。
4. フロントにログイン/登録 UI と認証ストアを追加し、ログイン後にタスク表示を行う。
5. テストを認証前提に更新する。

---

## バックエンド作業手順

### 1) 依存関係の追加
`backend/package.json` に以下を追加する。
- `bcrypt`
- `jsonwebtoken`
- `dotenv` (必要に応じて)

インストール例:
```bash
cd backend
npm install bcrypt jsonwebtoken dotenv
```

### 2) 環境変数
- JWT 署名用シークレットを `JWT_SECRET` として読み取る。
- ローカル開発では `.env` を使用してもよいが、Git にはコミットしない。

例:
```
JWT_SECRET=change-me
JWT_EXPIRES_IN=7d
```

### 3) DB スキーマの拡張
`backend/index.js` で起動時に以下を実行する。

- `users` テーブルを追加
```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

- `tasks` に `user_id` を追加
```sql
ALTER TABLE tasks ADD COLUMN user_id INTEGER;
```

※ SQLite では `ALTER TABLE ... ADD COLUMN` の重複実行で失敗する可能性がある。
`PRAGMA table_info(tasks)` でカラム存在を確認し、存在しない場合のみ `ALTER TABLE` を実行する。

### 4) 既存タスクの移行
- 初回起動時に「初期ユーザー」を作成する。
  - 例: `email = "admin@example.com"`
  - パスワードは `.env` の `DEFAULT_ADMIN_PASSWORD` でもよい
- `tasks.user_id` が NULL のレコードを初期ユーザーに割り当てる。
```sql
UPDATE tasks SET user_id = ? WHERE user_id IS NULL;
```

### 5) 認証ユーティリティ
以下を `backend/index.js` 内に追加するか、ファイル分割する。
- JWT 生成: `jwt.sign({ id, email }, JWT_SECRET, { expiresIn })`
- JWT 検証ミドルウェア
  - `Authorization` ヘッダを検証
  - トークンが無い場合は `401`
  - 不正なら `401`
  - `req.user = { id, email }` をセット

### 6) 認証 API の追加
- `POST /api/auth/register`
  - `email`, `password` を受け取り
  - 重複チェック
  - `bcrypt.hash` で保存
  - 作成後に JWT を返す

- `POST /api/auth/login`
  - `email`, `password` を受け取り
  - `bcrypt.compare` で検証
  - JWT を返す

- `GET /api/auth/me`
  - 認証ミドルウェア必須
  - `req.user` を返す

- `POST /api/auth/logout`
  - サーバ側は 200 を返すだけ (JWT はクライアント破棄)

### 7) tasks API を認証必須にする
- すべての `tasks` ルートに認証ミドルウェアを適用
- 取得系: `WHERE user_id = ?` を追加
- 作成系: `INSERT` 時に `user_id` をセット
- 更新/削除: `WHERE id = ? AND user_id = ?` を必ず使用

### 8) CORS 調整
- `Authorization` ヘッダを許可する
- 例:
```js
app.use(cors({
  origin: 'http://localhost:5173',
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## フロントエンド作業手順

### 1) 認証ストア追加
`frontend/src/stores/auth.js` を新規作成。
- state: `user`, `token`, `loading`, `error`
- actions:
  - `register(email, password)`
  - `login(email, password)`
  - `logout()`
  - `restore()` (localStorage にトークンがあれば `me` を叩く)

### 2) axios 共通化
- `frontend/src/lib/api.js` を追加し、axios インスタンスを作成
- `Authorization` を自動付与
- 401 で `auth.logout()` を呼び、ログイン画面に戻す

### 3) UI 追加
- `App.vue` にログイン/登録フォームを表示する UI を追加
- ルーティング無しで `v-if="auth.user"` によって表示を切り替える

UI 仕様:
- ログイン/登録のタブ切り替え
- 送信中の disabled 表示
- エラーメッセージは既存の `alert` スタイルに統合

### 4) タスク取得の更新
- `task` ストアの axios を共通インスタンスに切り替え
- `auth.user` が存在する時のみ `fetchTasks()` を実行

---

## テスト更新

### バックエンド
- `backend/tests/tasks.test.js` にユーザー作成 + ログインを追加し、JWT を各リクエストに付与
- `tasks` テーブルは `user_id` を必須にする
- 他ユーザーのタスクが取得/更新できないことを確認するテストを追加

### フロントエンド
- 最低限以下を更新:
  - 認証ストアの単体テスト (トークン保持 / logout)
  - ログイン状態でのみ Task UI が出ること

### E2E
- 可能ならログイン→タスク作成→表示→ログアウトのフローを追加

---

## 動作確認チェックリスト
- 未ログインで `/api/tasks` が `401` を返す
- ログイン後にタスクが表示される
- 別ユーザーでログインすると他ユーザーのタスクが見えない
- CRUD 操作がすべて自分のタスクにのみ適用される

---

## 変更対象ファイル目安
- `backend/index.js`
- `backend/package.json`
- `backend/tests/tasks.test.js`
- `frontend/src/stores/task.js`
- `frontend/src/stores/auth.js` (新規)
- `frontend/src/lib/api.js` (新規)
- `frontend/src/App.vue`

---

## 受け入れ条件 (Acceptance Criteria)
- ログイン後のみタスク操作が可能である。
- タスクはユーザーごとに分離される。
- 既存タスクは初期ユーザーに移行される。
- バックエンド/フロントのテストが通る (失敗時は原因を記録)。

## 最終依頼: テスト作成と実施
- 実装後に不足しているテストを作成・更新する。
- 以下を順に実行して結果を記録する。
  - `cd backend && npm test`
  - `cd frontend && npm test`
  - `cd frontend && npm run test:e2e`
- 失敗した場合は原因と対応をまとめ、再実行する。
