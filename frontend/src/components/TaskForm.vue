<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
  task: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['submit', 'cancel']);

const form = ref({
  title: '',
  description: '',
  priority: 'medium',
  due_date: ''
});

const isEditing = computed(() => props.task !== null);

watch(() => props.task, (newTask) => {
  if (newTask) {
    form.value = {
      title: newTask.title,
      description: newTask.description || '',
      priority: newTask.priority,
      due_date: newTask.due_date || ''
    };
  }
}, { immediate: true });

const handleSubmit = () => {
  if (!form.value.title.trim()) {
    alert('タイトルを入力してください');
    return;
  }
  
  emit('submit', { ...form.value });
  resetForm();
};

const resetForm = () => {
  form.value = {
    title: '',
    description: '',
    priority: 'medium',
    due_date: ''
  };
};

const onCancel = () => {
  resetForm();
  emit('cancel');
};
</script>

<template>
  <section class="sheet form-card" style="--delay: 40ms">
    <h2 class="sheet-title">
      {{ isEditing ? 'タスクを編集' : '新しいタスクを作成' }}
    </h2>

    <form @submit.prevent="handleSubmit" class="form-grid">
      <div class="form-field">
        <label class="field-label">
          タイトル *
        </label>
        <input
          v-model="form.title"
          type="text"
          placeholder="タスクのタイトルを入力"
          class="field-input"
          required
        />
      </div>

      <div class="form-field">
        <label class="field-label">
          説明
        </label>
        <textarea
          v-model="form.description"
          placeholder="タスクの詳細を入力"
          rows="3"
          class="field-textarea"
        />
      </div>

      <div class="form-row">
        <div class="form-field">
          <label class="field-label">
            優先度
          </label>
          <select
            v-model="form.priority"
            class="field-select"
          >
            <option value="low">低</option>
            <option value="medium">中</option>
            <option value="high">高</option>
          </select>
        </div>

        <div class="form-field">
          <label class="field-label">
            期限日
          </label>
          <input
            v-model="form.due_date"
            type="date"
            class="field-input"
          />
        </div>
      </div>

      <div class="button-row">
        <button
          type="submit"
          class="button-primary"
        >
          {{ isEditing ? '更新' : '作成' }}
        </button>

        <button
          v-if="isEditing"
          type="button"
          @click="onCancel"
          class="button-secondary"
        >
          キャンセル
        </button>
      </div>
    </form>
  </section>
</template>
