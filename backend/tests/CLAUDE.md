# Backend Tests - Jest

## Tech
- Jest + Supertest

## Commands
- `npm test` - テスト実行

## Coverage
- 80%以上を維持

## Test Files
- `tasks.test.js` - 認証・タスクAPIのテスト
  - Auth API Tests
    - register: ユーザー登録、重複チェック、バリデーション
    - login: 認証成功/失敗
    - me: トークン検証
  - Task API Tests (with Auth)
    - 認証必須の確認
    - ユーザー別タスク分離
    - CRUD操作（作成、読取、更新、削除）
    - 他ユーザーのタスク操作不可
