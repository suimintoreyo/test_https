# Cycle 3: Identity Disorder 実験

## アイディア概要

Cycle 3 はタスクのアイデンティティを意図的に混乱させる機能群:

1. **自動タグ変異 (Auto Tag Mutation)** - タスクタイトルから自動的にタグを割り当てる機能
2. **優先度ルーレット (Priority Roulette)** - タスク完了時に他のタスクの優先度をランダム再抽選
3. **タスク融合 (Task Fusion)** - 類似タスクを自動的に融合して1つにまとめる機能

## 想定データ構造

```typescript
// 拡張タスク構造
interface Task {
  id: string
  title: string
  description?: string
  status: 'todo' | 'in-progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  tags: string[]
  created_at: string
  updated_at: string
  // Cycle 3 追加分
  auto_tags?: string[]      // 自動タグ変異で付与されたタグ
  merged_from?: string[]    // 融合元タスクIDリスト
  archived?: boolean        // 融合済みの元タスク用フラグ
}
```

```typescript
// ルーレット履歴
interface RouletteLog {
  id: string
  timestamp: string
  completed_task_id: string
  affected_tasks: Array<{
    task_id: string
    old_priority: string
    new_priority: string
  }>
  seed: number  // 再現性のためのシード
}
```

## UI/UX 方針

- **自動タグ変異**: タスク作成/編集時に自動的にタグが表示される。手動編集も可能
- **優先度ルーレット**: タスク完了時にアニメーション付きで再抽選を表示。履歴ページでログ参照
- **タスク融合**: 類似タスクの検出時に融合確認モーダルを表示。融合後は `merged_from` を可視化

## 想定 API 変更点

```typescript
// 新規エンドポイント
POST   /api/tasks/auto-tag          // タスクタイトルからタグを生成
POST   /api/tasks/:id/roulette      // 優先度ルーレット実行
POST   /api/tasks/fuse              // 類似タスク融合
GET    /api/roulette-logs           // ルーレット履歴一覧
```

## 実現性評価

| アイディア | 難易度 | 理由 |
|-----------|--------|------|
| 自動タグ変異 | Medium | ハッシュ関数実装が必要だが決定性は保証できる |
| 優先度ルーレット | Quick | シード付き乱数で再現可能 |
| タスク融合 | Medium | 類似度計算アルゴリズムが必要 |

## 検証用ファイル

- `mock-data.json` - タスクとタグのサンプルデータ
- `pseudo-logic.md` - ルーレット/融合の疑似コード
