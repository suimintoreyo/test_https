<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
  filters: {
    type: Object,
    required: true
  }
});

const emit = defineEmits('update:filters');
</script>

<template>
  <section class="sheet filter-card" style="--delay: 80ms">
    <div class="filter-layout">
      <div>
        <h2 class="sheet-title">フィルター</h2>
        <p class="page-subtitle">今の視点に合わせて絞り込み。</p>
      </div>

      <div class="filter-controls">
        <div class="filter-field">
          <label class="field-label">ステータス</label>
          <select
            :value="filters.status"
            @input="emit('update:filters', { ...filters, status: $event.target.value })"
            class="field-select"
          >
            <option value="all">すべて</option>
            <option value="pending">未完了</option>
            <option value="completed">完了済み</option>
          </select>
        </div>

        <div class="filter-field">
          <label class="field-label">優先度</label>
          <select
            :value="filters.priority"
            @input="emit('update:filters', { ...filters, priority: $event.target.value })"
            class="field-select"
          >
            <option value="all">すべて</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>

        <div class="filter-field">
          <label class="field-label">期限日</label>
          <select
            :value="filters.dueDate"
            @input="emit('update:filters', { ...filters, dueDate: $event.target.value })"
            class="field-select"
          >
            <option value="all">すべて</option>
            <option value="overdue">期限切れ</option>
            <option value="today">今日</option>
            <option value="upcoming">今後</option>
          </select>
        </div>
      </div>
    </div>
  </section>
</template>
