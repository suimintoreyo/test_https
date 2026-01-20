<script setup>
import { defineProps, defineEmits } from 'vue';
import TaskItem from './TaskItem.vue';

defineProps({
  tasks: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
});

defineEmits(['toggle', 'edit', 'delete']);
</script>

<template>
  <div>
    <div v-if="loading" class="list-loading">
      <div class="spinner"></div>
      <p>読み込み中...</p>
    </div>

    <div v-else-if="tasks.length === 0" class="empty-state">
      <svg xmlns="http://www.w3.org/2000/svg" class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <p>タスクがありません</p>
    </div>

    <div v-else class="task-stack">
      <TaskItem
        v-for="(task, index) in tasks"
        :key="task.id"
        :task="task"
        :style="{ '--delay': `${index * 40}ms` }"
        @toggle="$emit('toggle', $event)"
        @edit="$emit('edit', $event)"
        @delete="$emit('delete', $event)"
      />
    </div>
  </div>
</template>
