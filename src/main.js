import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { setAuthToken } from './lib/api'
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css';

const storedToken = localStorage.getItem('auth_token')
if (storedToken) {
  setAuthToken(storedToken)
}

createApp(App).use(Antd).mount('#app')
