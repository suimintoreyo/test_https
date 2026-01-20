<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
  config: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['save']);

const form = ref({
  host: '',
  port: '2222',
  username: '',
  password_plain: ''
});

const localMessage = ref('');

const headerTitle = computed(() => (props.config ? 'ターミナル接続の設定' : 'ターミナル接続の初期設定'));
const statusLabel = computed(() => (props.config ? '設定済み' : 'セットアップ'));

watch(() => props.message, () => {
  localMessage.value = '';
});
watch(() => props.config, (value) => {
  if (value) {
    form.value = {
      host: value.host || '',
      port: value.port ? String(value.port) : '2222',
      username: value.username || '',
      password_plain: ''
    };
  }
}, { immediate: true });

const handleSubmit = () => {
  localMessage.value = '';
  if (!form.value.host || !form.value.port || !form.value.username) {
    localMessage.value = '接続先とユーザー名は必須です。';
    return;
  }
  if (!props.config && !form.value.password_plain) {
    localMessage.value = '初期設定にはパスワードが必要です。';
    return;
  }
  emit('save', { ...form.value, port: Number(form.value.port) });
};
</script>

<template>
  <section class="sheet form-card" style="--delay: 100ms">
    <header class="panel-header">
      <div>
        <p class="panel-caption">管理者限定</p>
        <h2 class="sheet-title">{{ headerTitle }}</h2>
      </div>
      <span class="status-chip">{{ statusLabel }}</span>
    </header>

    <div class="form-grid">
      <div class="form-row">
        <div class="form-field">
          <label class="field-label">ホスト</label>
          <input
            v-model="form.host"
            type="text"
            placeholder="192.168.0.10"
            class="field-input"
            :disabled="loading"
          />
        </div>
        <div class="form-field">
          <label class="field-label">ポート</label>
          <input
            v-model="form.port"
            type="number"
            min="1"
            max="65535"
            class="field-input"
            :disabled="loading"
          />
        </div>
      </div>

      <div class="form-row">
        <div class="form-field">
          <label class="field-label">ユーザー名</label>
          <input
            v-model="form.username"
            type="text"
            placeholder="remote-user"
            class="field-input"
            :disabled="loading"
          />
        </div>
        <div class="form-field">
          <label class="field-label">パスワード</label>
          <input
            v-model="form.password_plain"
            type="password"
            placeholder="初回設定時に必須"
            class="field-input"
            :disabled="loading"
          />
        </div>
      </div>
    </div>

    <div class="button-row">
      <button class="button-primary" :disabled="loading" @click="handleSubmit">
        {{ loading ? '保存中...' : '接続設定を保存' }}
      </button>
    </div>

    <p v-if="localMessage" class="alert">{{ localMessage }}</p>
    <p v-if="props.message" class="alert">{{ props.message }}</p>
    <p v-if="props.error" class="alert">{{ props.error }}</p>
    <p v-if="config?.host" class="help-text">
      現在の接続先: {{ config.host }}:{{ config.port }} / {{ config.username }}
    </p>
  </section>
</template>

<style scoped>
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.panel-caption {
  font-size: 0.82rem;
  color: var(--muted);
}

.status-chip {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 0.8rem;
  font-weight: 600;
}

.help-text {
  margin-top: 12px;
  font-size: 0.85rem;
  color: var(--muted);
}
</style>
