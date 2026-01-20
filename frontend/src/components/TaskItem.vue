<script setup>
import { computed } from 'vue';

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['toggle', 'edit', 'delete']);

const isOverdue = computed(() => {
  if (!props.task.due_date || props.task.completed) return false;
  const today = new Date().toISOString().split('T')[0];
  return props.task.due_date < today;
});

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};
</script>

<template>
  <div 
    class="task-item"
    :class="{ 
      'is-completed': task.completed,
      'is-overdue': isOverdue && !task.completed 
    }"
  >
    <div class="task-left">
      <button
        @click="emit('toggle', task.id)"
        class="task-check"
        :class="{ 'is-completed': task.completed }"
      >
        <svg v-if="task.completed" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </button>

      <div class="task-body">
        <h3 
          class="task-title"
          :class="{ 'is-completed': task.completed }"
        >
          {{ task.title }}
        </h3>
        <p v-if="task.description" class="task-desc">
          {{ task.description }}
        </p>

        <div class="task-meta">
          <span 
            class="task-tag"
            :data-priority="task.priority"
          >
            {{ task.priority }}
          </span>

          <span 
            v-if="task.due_date" 
            class="task-tag task-tag--due"
            :class="{ 'is-overdue': isOverdue }"
          >
            {{ formatDate(task.due_date) }}
            <span v-if="isOverdue" class="task-tag-alert">期限切れ</span>
          </span>
        </div>
      </div>
    </div>

    <div class="task-actions">
      <button
        @click="emit('edit', task)"
        class="task-action"
        title="編集"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </button>

      <button
        @click="emit('delete', task.id)"
        class="task-action is-danger"
        title="削除"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
      </button>
    </div>
  </div>
</template>
