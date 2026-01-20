# E2E Tests - Playwright

## Tech
- Playwright

## Commands
- `npm run test:e2e` - E2E実行
- `npm run test:e2e:ui` - UIモード

## Note
- バックエンド起動必須

## Test Files
- `auth.spec.js` - 認証フローのテスト
  - ログインフォーム表示
  - ユーザー登録
  - ログイン成功/失敗
  - ログアウト
  - タブ切り替え
  - セッション永続化
- `task-*.spec.js` - タスク操作のテスト
