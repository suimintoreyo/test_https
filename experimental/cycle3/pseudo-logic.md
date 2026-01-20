# 疑似コード: Cycle 3 機能

## 自動タグ変異 (Auto Tag Mutation)

```typescript
function generateAutoTags(title: string, availableTags: string[]): string[] {
  const TAG_COUNT = 2

  function deterministicHash(input: string): number {
    let hash = 0
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return Math.abs(hash)
  }

  const hash = deterministicHash(title.toLowerCase())
  const selectedTags: string[] = []

  for (let i = 0; i < TAG_COUNT; i++) {
    const index = (hash + i * 17) % availableTags.length
    const tag = availableTags[index]
    if (!selectedTags.includes(tag)) {
      selectedTags.push(tag)
    }
  }

  return selectedTags
}

// 使用例
const tags = generateAutoTags("Prepare presentation for client meeting", TAG_POOL)
// -> ["Finance", "Social"]
```

---

## 優先度ルーレット (Priority Roulette)

```typescript
interface RouletteResult {
  affectedTasks: Array<{
    taskId: string
    oldPriority: string
    newPriority: string
  }>
  seed: number
}

function executeRoulette(
  allTasks: Task[],
  completedTaskId: string,
  seed: number
): RouletteResult {
  const PRIORITIES = ['low', 'medium', 'high'] as const
  const targetCount = (seed % 3) + 1 // 1-3件

  const availableTasks = allTasks.filter(t => t.id !== completedTaskId && !t.archived)
  const affectedTasks: RouletteResult['affectedTasks'] = []

  // シード付き乱数生成器
  let rngState = seed
  const rng = () => {
    rngState = (rngState * 1103515245 + 12345) & 0x7fffffff
    return rngState / 0x7fffffff
  }

  for (let i = 0; i < Math.min(targetCount, availableTasks.length); i++) {
    const randomIndex = Math.floor(rng() * availableTasks.length)
    const task = availableTasks[randomIndex]

    const newPriorityIndex = Math.floor(rng() * PRIORITIES.length)
    const newPriority = PRIORITIES[newPriorityIndex]

    if (task.priority !== newPriority) {
      affectedTasks.push({
        taskId: task.id,
        oldPriority: task.priority,
        newPriority
      })
      task.priority = newPriority
    }
  }

  return { affectedTasks, seed }
}

// 使用例
const result = executeRoulette(tasks, 'task-005', 12345)
// {
//   affectedTasks: [
//     { taskId: 'task-001', oldPriority: 'high', newPriority: 'low' },
//     { taskId: 'task-004', oldPriority: 'low', newPriority: 'high' }
//   ],
//   seed: 12345
// }
```

---

## タスク融合 (Task Fusion)

```typescript
interface SimilarityResult {
  task1Id: string
  task2Id: string
  similarity: number // 0-1
}

function calculateSimilarity(task1: Task, task2: Task): number {
  const SIMILARITY_THRESHOLD = 0.6

  // タイトルの類似度 (Jaccard)
  const words1 = task1.title.toLowerCase().split(/\s+/)
  const words2 = task2.title.toLowerCase().split(/\s+/)
  const set1 = new Set(words1)
  const set2 = new Set(words2)
  const intersection = new Set([...set1].filter(x => set2.has(x)))
  const union = new Set([...set1, ...set2])
  const titleSimilarity = intersection.size / union.size

  // 説明の類似度
  let descSimilarity = 0
  if (task1.description && task2.description) {
    const descWords1 = task1.description.toLowerCase().split(/\s+/)
    const descWords2 = task2.description.toLowerCase().split(/\s+/)
    const descSet1 = new Set(descWords1)
    const descSet2 = new Set(descWords2)
    const descIntersection = new Set([...descSet1].filter(x => descSet2.has(x)))
    const descUnion = new Set([...descSet1, ...descSet2])
    descSimilarity = descUnion.size > 0 ? descIntersection.size / descUnion.size : 0
  }

  // 重み付き平均
  const similarity = (titleSimilarity * 0.7) + (descSimilarity * 0.3)

  return similarity
}

function findSimilarTasks(allTasks: Task[]): SimilarityResult[] {
  const results: SimilarityResult[] = []

  for (let i = 0; i < allTasks.length; i++) {
    for (let j = i + 1; j < allTasks.length; j++) {
      const similarity = calculateSimilarity(allTasks[i], allTasks[j])
      if (similarity >= 0.6) {
        results.push({
          task1Id: allTasks[i].id,
          task2Id: allTasks[j].id,
          similarity
        })
      }
    }
  }

  return results.sort((a, b) => b.similarity - a.similarity)
}

function fuseTasks(task1: Task, task2: Task): Task {
  return {
    id: `fused-${Date.now()}`,
    title: `Fused: ${task1.title} and ${task2.title}`,
    description: `Combined task from ${task1.id} and ${task2.id}\n\n${task1.description || ''}\n\n${task2.description || ''}`,
    status: 'todo',
    priority: task1.priority === 'high' || task2.priority === 'high' ? 'high' : 'medium',
    tags: [...new Set([...task1.tags, ...task2.tags])],
    merged_from: [task1.id, task2.id],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}

// 使用例
const similarPairs = findSimilarTasks(tasks)
// [
//   { task1Id: 'task-002', task2Id: 'task-003', similarity: 0.75 }
// ]

const fusedTask = fuseTasks(tasks[1], tasks[2])
// {
//   id: 'fused-...',
//   title: 'Fused: Review documentation and Prepare presentation',
//   ...
//   merged_from: ['task-002', 'task-003']
// }
```

---

## 検証用テストケース

```typescript
// Test 1: 同じタイトルで同じタグが生成される
const tags1 = generateAutoTags("Test task", TAG_POOL)
const tags2 = generateAutoTags("Test task", TAG_POOL)
assert(JSON.stringify(tags1) === JSON.stringify(tags2))

// Test 2: 異なるタイトルで異なるタグが生成される
const tags3 = generateAutoTags("Different task", TAG_POOL)
assert(JSON.stringify(tags1) !== JSON.stringify(tags3))

// Test 3: ルーレットは同じシードで同じ結果
const result1 = executeRoulette(tasks, 'task-005', 12345)
const result2 = executeRoulette(tasks, 'task-005', 12345)
assert(JSON.stringify(result1) === JSON.stringify(result2))

// Test 4: 類似度計算
const sim = calculateSimilarity(
  { title: "Review documentation" },
  { title: "Review docs" }
)
assert(sim > 0.5)
```
