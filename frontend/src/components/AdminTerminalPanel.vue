<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const props = defineProps({
  token: {
    type: String,
    default: ''
  },
  config: {
    type: Object,
    default: null
  }
});

const tabs = ['Session 1', 'Session 2'];
const activeTab = ref(0);
const containers = [null, null];
const terminals = [null, null];
const fitAddons = [null, null];
const sockets = [null, null];
const statuses = ref(['idle', 'idle']);
const errors = ref(['', '']);
const initialized = ref([false, false]);

const connect = (index) => {
  if (!props.token || !props.config) {
    return;
  }
  if (sockets[index]) {
    sockets[index].close();
  }

  const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const apiBase = new URL(import.meta.env.VITE_API_BASE || 'http://localhost:3001');
  const wsUrl = new URL(`${wsProtocol}://${apiBase.host}/ws/terminal`);
  wsUrl.searchParams.set('token', props.token);
  const socket = new WebSocket(wsUrl.toString());
  sockets[index] = socket;
  statuses.value[index] = 'connecting';
  errors.value[index] = '';

  socket.onopen = () => {
    statuses.value[index] = 'connected';
    if (!terminals[index]) {
      terminals[index] = new Terminal({
        cursorBlink: true,
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        fontSize: 13,
        theme: {
          background: '#101012',
          foreground: '#e7e3d8'
        }
      });
      fitAddons[index] = new FitAddon();
      terminals[index].loadAddon(fitAddons[index]);
      terminals[index].open(containers[index]);
      fitAddons[index].fit();
      terminals[index].onData((data) => {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: 'input', data }));
        }
      });
      initialized.value[index] = true;
    }
    requestAnimationFrame(() => resizeActive());
  };

  socket.onmessage = (event) => {
    let payload = null;
    try {
      payload = JSON.parse(event.data);
    } catch (error) {
      return;
    }
    if (payload.type === 'output' && terminals[index]) {
      terminals[index].write(payload.data);
    }
    if (payload.type === 'error') {
      errors.value[index] = payload.message;
    }
  };

  socket.onclose = () => {
    statuses.value[index] = 'closed';
  };

  socket.onerror = () => {
    statuses.value[index] = 'error';
    errors.value[index] = '通信エラーが発生しました。';
  };
};

const disconnect = (index) => {
  if (sockets[index]) {
    sockets[index].close();
  }
};

const resizeActive = () => {
  if (!initialized.value[activeTab.value]) {
    return;
  }
  const addon = fitAddons[activeTab.value];
  const term = terminals[activeTab.value];
  const socket = sockets[activeTab.value];
  if (!addon || !term || !socket || socket.readyState !== WebSocket.OPEN) {
    return;
  }
  addon.fit();
  socket.send(JSON.stringify({
    type: 'resize',
    cols: term.cols,
    rows: term.rows
  }));
};

onMounted(() => {
  window.addEventListener('resize', resizeActive);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeActive);
  sockets.forEach((socket) => socket?.close());
  terminals.forEach((term) => term?.dispose());
});

watch(activeTab, () => {
  requestAnimationFrame(() => resizeActive());
});
</script>

<template>
  <section class="sheet terminal-card" style="--delay: 120ms">
    <header class="panel-header">
      <div>
        <p class="panel-caption">管理者限定</p>
        <h2 class="sheet-title">管理ターミナル</h2>
      </div>
      <div class="panel-actions">
        <span class="status-chip">{{ statuses[activeTab] }}</span>
        <button class="button-secondary" @click="connect(activeTab)">接続</button>
        <button class="button-secondary" @click="disconnect(activeTab)">切断</button>
      </div>
    </header>

    <div class="terminal-tabs">
      <button
        v-for="(label, index) in tabs"
        :key="label"
        :class="['tab-chip', { active: activeTab === index }]"
        @click="activeTab = index"
      >
        {{ label }}
      </button>
    </div>

    <div class="terminal-surface">
      <div
        v-for="(label, index) in tabs"
        :key="label"
        :class="['terminal-pane', { active: activeTab === index }]"
        :ref="(el) => (containers[index] = el)"
      ></div>
    </div>

    <p v-if="errors[activeTab]" class="alert">{{ errors[activeTab] }}</p>
  </section>
</template>

<style scoped>
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.panel-caption {
  font-size: 0.82rem;
  color: var(--muted);
}

.status-chip {
  padding: 6px 12px;
  border-radius: 999px;
  background: #101012;
  color: #f1ede4;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.terminal-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.terminal-tabs {
  display: flex;
  gap: 8px;
}

.tab-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: none;
  background: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  box-shadow: var(--shadow-soft);
}

.tab-chip.active {
  background: var(--accent-soft);
  color: var(--accent-strong);
}

.terminal-surface {
  border-radius: 16px;
  background: #101012;
  padding: 12px;
  min-height: 320px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}

.terminal-pane {
  display: none;
  min-height: 300px;
}

.terminal-pane.active {
  display: block;
}
</style>
