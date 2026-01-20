# Frontend Unit Tests - Vitest

## Tech
- Vitest + Vue Test Utils

## Commands
- `npm test` - テスト実行
- `npm run test:ui` - UIモード

## Coverage
- 75%以上を維持

## Test Files
- `unit/stores/auth.spec.js` - 認証ストアのテスト
  - register: ユーザー登録、エラーハンドリング
  - login: ログイン成功、失敗
  - logout: ユーザー・トークン破棄
  - restore: セッション復元
- `unit/stores/task.spec.js` - タスクストアのテスト
- `unit/components/*.spec.js` - Vueコンポーネントのテスト
