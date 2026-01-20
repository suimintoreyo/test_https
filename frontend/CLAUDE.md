# Frontend - Vue 3 + Vite

## Tech
- Vue 3 (Composition API)
- Vite, Pinia, Axios
- JWT authentication

## Commands
- `npm run dev` - 開発サーバー (port 5173)
- `npm run build` - ビルド
- `npm test` - 単体テスト
- `npm run test:e2e` - E2Eテスト

## Style
- `<script setup>` 記法
- 2-space indent

## Stores
- `stores/auth.js` - 認証ストア（login, logout, register, restore）
- `stores/task.js` - タスクストア

## API Client
- `lib/api.js` - Axios共通インスタンス
  - Authorizationヘッダー自動付与
  - 401エラー時自動ログアウト
  - `VITE_API_BASE` でAPIベースURLを指定

## Admin Terminal
- 管理者ユーザーのみ表示
- `components/AdminTerminalSetup.vue` - 接続設定フォーム
- `components/AdminTerminalPanel.vue` - xterm.js ターミナルUI
- 操作ログはJSONLで期間指定ダウンロード

## Auth Flow
1. ユーザー登録/ログイン → JWT取得
2. JWTをlocalStorageに保存
3. APIリクエスト時にAuthorization: Bearer <token>を自動付与
4. セッション復元時は`/api/auth/me`を呼び出し
