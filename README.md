# タスク管理アプリ

タスク管理用のフルスタックWebアプリケーション。Vue 3 + Vite + Express.js + SQLiteを使用して構築されています。

## 機能

- ✅ タスクの作成、編集、削除
- ✅ 優先度（低、中、高）の設定
- ✅ 期限日の設定と期限切れの表示
- ✅ タスクのフィルタリング（ステータス、優先度、期限日）
- ✅ タスクの完了/未完了の切り替え
- ✅ SQLiteデータベースによるデータ永続化

## 技術スタック

### Frontend
- Vue 3 (Composition API)
- Vite
- Pinia (状態管理)
- Axios (HTTPクライアント)

### Backend
- Express.js
- SQLite (better-sqlite3)
- CORS
- Body-parser

## プロジェクト構成

```
task-manager/
├── frontend/          # Vue 3 + Vite フロントエンド
│   ├── src/
│   │   ├── components/  # Vueコンポーネント
│   │   ├── stores/      # Piniaストア
│   │   └── App.vue
│   └── package.json
├── backend/           # Express.js バックエンド
│   ├── index.js       # メインサーバーファイル
│   ├── tasks.db       # SQLiteデータベース（自動生成）
│   └── package.json
└── README.md
```

## インストールと実行

### 前提条件
- Node.js (v14以上)
- npm

### バックエンドのセットアップ

1. バックエンドディレクトリに移動：
```bash
cd backend
```

2. 依存関係をインストール：
```bash
npm install
```

3. サーバーを起動：
```bash
npm run dev
```

サーバーは `http://localhost:3001` で実行されます。

### フロントエンドのセットアップ

1. フロントエンドディレクトリに移動：
```bash
cd frontend
```

2. 依存関係をインストール：
```bash
npm install
```

3. 開発サーバーを起動：
```bash
npm run dev
```

フロントエンドは `http://localhost:5173` で実行されます。

## APIエンドポイント

### タスクの取得
```
GET /api/tasks
```
クエリパラメータ：
- `status`: `all` | `pending` | `completed`
- `priority`: `all` | `high` | `medium` | `low`
- `dueDate`: `all` | `overdue` | `today` | `upcoming`

### タスクの作成
```
POST /api/tasks
Content-Type: application/json

{
  "title": "タスクタイトル",
  "description": "タスクの説明",
  "priority": "medium",
  "due_date": "2024-01-15"
}
```

### タスクの更新
```
PUT /api/tasks/:id
Content-Type: application/json

{
  "title": "更新されたタイトル",
  "description": "更新された説明",
  "priority": "high",
  "due_date": "2024-01-20",
  "completed": true
}
```

### タスクの削除
```
DELETE /api/tasks/:id
```

### タスクの完了ステータスを切り替え
```
PATCH /api/tasks/:id/toggle
```

## データベーススキーマ

### tasks テーブル

| カラム名 | タイプ | 説明 |
|---------|--------|------|
| id | INTEGER | 主キー（自動採番） |
| title | TEXT | タスクタイトル（必須） |
| description | TEXT | タスクの説明 |
| priority | TEXT | 優先度（low, medium, high） |
| due_date | DATE | 期限日 |
| completed | BOOLEAN | 完了フラグ |
| created_at | DATETIME | 作成日時 |
| updated_at | DATETIME | 更新日時 |

## 開発

### バックエンドの開発モード
```bash
cd backend
npm run dev
```
nodemonを使用して、ファイルの変更を監視し自動再起動します。

### フロントエンドの開発モード
```bash
cd frontend
npm run dev
```
Viteの開発サーバーが起動し、ホットモジュールリプレースメント（HMR）が有効になります。

### 本番ビルド

フロントエンドのビルド：
```bash
cd frontend
npm run build
```

ビルド成果物は `frontend/dist/` ディレクトリに生成されます。

## トラブルシューティング

### バックエンドが起動しない場合
- ポート3001が他のアプリケーションで使用されていないか確認してください
- 必要なパッケージが正しくインストールされているか確認してください

### フロントエンドがバックエンドに接続できない場合
- バックエンドが実行中であることを確認してください（`http://localhost:3001`）
- CORS設定が有効になっていることを確認してください（`backend/index.js`で設定済み）

### データベースが見つからない場合
- `backend/index.js`を初めて実行すると、`tasks.db`が自動的に作成されます
- 手動で削除した場合は、サーバーを再起動してください

## テスト

### バックエンドテスト

**技術スタック**: Jest + Supertest

**カバレッジ**: 80%以上

```bash
cd backend
npm test
```

**テスト内容**:
- APIエンドポイントの動作確認（GET, POST, PUT, DELETE, PATCH）
- フィルタリング機能のテスト
- エラーハンドリングのテスト
- バリデーションのテスト

**カバレッジレポート**: `backend/coverage/` ディレクトリに生成

---

### フロントエンド単体テスト

**技術スタック**: Vitest + Vue Test Utils

**カバレッジ**: 75%以上

```bash
cd frontend
npm test
```

**テスト内容**:
- Vueコンポーネントのレンダリングとインタラクション
- Piniaストアのアクションとゲッター
- コンポーネント間のイベントフロー
- ユーザーインタラクションのシミュレーション

**カバレッジレポート**: `frontend/coverage/` ディレクトリに生成

---

### E2Eテスト

**技術スタック**: Playwright

```bash
cd frontend
npm run test:e2e
```

**テストシナリオ**:
- タスク作成フロー（全フィールド、最小フィールド、バリデーション）
- タスク編集フロー（全フィールド更新、キャンセル操作）
- タスク削除フロー（確認ダイアログ、キャンセル操作）
- タスク完了フロー（チェックボックス、スタイル変更）
- タスクフィルタリング（ステータス、優先度、組み合わせ）

**オプション**:
- `npm run test:e2e:ui` - UIモードで実行
- `npx playwright show-report` - テストレポートを表示

---

### 全テストの実行

```bash
./test-all.sh
```

このスクリプトは以下を実行します：
1. バックエンドAPIテスト
2. フロントエンド単体テスト
3. E2Eテスト（バックエンドサーバーを自動的に起動）

---

### テスト構成

```
task-manager/
├── backend/
│   ├── tests/
│   │   ├── setup.js
│   │   └── tasks.test.js
│   └── jest.config.js
├── frontend/
│   ├── tests/
│   │   ├── setup.js
│   │   ├── unit/
│   │   │   ├── components/
│   │   │   │   ├── TaskItem.spec.js
│   │   │   │   ├── TaskForm.spec.js
│   │   │   │   ├── TaskFilter.spec.js
│   │   │   │   └── TaskList.spec.js
│   │   │   └── stores/
│   │   │       └── task.spec.js
│   │   └── e2e/
│   │       ├── task-creation.spec.js
│   │       ├── task-editing.spec.js
│   │       ├── task-deletion.spec.js
│   │       ├── task-completion.spec.js
│   │       └── task-filtering.spec.js
│   ├── vitest.config.js
│   └── playwright.config.js
└── test-all.sh
```

---

## ライセンス

ISC
