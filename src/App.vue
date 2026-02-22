<script setup>
import { onMounted, ref } from 'vue';
import ProductList from './components/ProductList.vue';
import api, { clearAuthToken, setAuthToken } from './lib/api';
import { UserOutlined, LockOutlined, LogoutOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';

const email = ref('demo@compasia.local');
const password = ref('Password123!');
const token = ref(localStorage.getItem('auth_token'));
const user = ref(null);
const loading = ref(false);
const wsStatus = ref('Disconnected');
const wsMessages = ref([]);
let ws = null;

const connectWebSocket = (authToken) => {
  if (ws) {
    ws.close();
    ws = null;
  }
  wsStatus.value = 'Disconnected';
  if (!authToken) return;

  ws = new WebSocket(`ws://localhost:8081/?token=${encodeURIComponent(authToken)}`);
  ws.onopen = () => {
    wsStatus.value = 'Connected';
  };
  ws.onmessage = (event) => {
    wsMessages.value = [event.data, ...wsMessages.value].slice(0, 20);
    // Show notification for updates
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'upload_processed') {
        message.success('File processed successfully!');
        // Dispatch global event for components to react
        window.dispatchEvent(new CustomEvent('product-update'));
      }
    } catch (e) { }
  };
  ws.onclose = () => {
    wsStatus.value = 'Disconnected';
  };
};

const handleLogin = async () => {
  loading.value = true;
  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value,
    });
    setAuthToken(response.data.token);
    token.value = response.data.token;
    user.value = response.data.user;
    connectWebSocket(response.data.token);
    message.success('Login successful');
  } catch (err) {
    message.error(err.response?.data?.message || 'Login failed');
  } finally {
    loading.value = false;
  }
};

const handleLogout = async () => {
  try {
    await api.post('/logout');
    message.success('Logged out');
  } finally {
    clearAuthToken();
    token.value = null;
    user.value = null;
    connectWebSocket(null);
  }
};

onMounted(async () => {
  if (!token.value) return;
  try {
    const response = await api.get('/me');
    user.value = response.data.user;
    connectWebSocket(token.value);
  } catch (err) {
    clearAuthToken();
    token.value = null;
  }
});
</script>

<template>
  <a-layout class="app-layout">
    <a-layout-header class="header">
      <div class="logo">CompAsia</div>
      <div class="header-right">
        <span v-if="user" class="user-name">Welcome, {{ user.name }}</span>
        <a-button v-if="token" type="primary" danger ghost @click="handleLogout">
          <template #icon>
            <LogoutOutlined />
          </template>
          Logout
        </a-button>
      </div>
    </a-layout-header>

    <a-layout-content class="content">
      <div v-if="!token" class="login-container">
        <a-card title="Login" style="width: 400px; margin: 0 auto; margin-top: 100px" shadow>
          <a-form layout="vertical">
            <a-form-item label="Email">
              <a-input v-model:value="email" placeholder="Email" size="large">
                <template #prefix>
                  <UserOutlined />
                </template>
              </a-input>
            </a-form-item>
            <a-form-item label="Password">
              <a-input-password v-model:value="password" placeholder="Password" size="large">
                <template #prefix>
                  <LockOutlined />
                </template>
              </a-input-password>
            </a-form-item>
            <a-button type="primary" block size="large" :loading="loading" @click="handleLogin">
              Sign In
            </a-button>
            <div style="margin-top: 16px; color: #888; font-size: 12px; text-align: center">
              Dummy: demo@compasia.local / Password123!
            </div>
          </a-form>
        </a-card>
      </div>

      <div v-else class="dashboard-container">
        <ProductList />
      </div>
    </a-layout-content>

    <a-layout-footer style="text-align: center">
      CompAsia Assessment ©2026
      <div style="font-size: 12px; color: #ccc; margin-top: 5px">
        WS Status: <a-tag :color="wsStatus === 'Connected' ? 'green' : 'red'">{{ wsStatus }}</a-tag>
      </div>
    </a-layout-footer>
  </a-layout>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #001529;
  padding: 0 24px;
}

.logo {
  color: white;
  font-size: 20px;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-name {
  color: white;
}

.content {
  padding: 24px;
  background: #f0f2f5;
}

.login-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 80vh;
}

.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
