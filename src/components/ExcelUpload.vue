<template>
  <div class="excel-upload">
    <a-upload
      :before-upload="beforeUpload"
      :show-upload-list="false"
      accept=".xlsx, .xls, .csv"
    >
      <a-button :loading="uploading" type="primary">
        <template #icon>
            <span v-if="!uploading">📤</span>
        </template>
        {{ uploading ? 'Uploading...' : 'Upload File' }}
      </a-button>
    </a-upload>
    <span v-if="message" :class="['message', messageType]">{{ message }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '../lib/api';

const emit = defineEmits(['upload-success']);
const uploading = ref(false);
const message = ref('');
const messageType = ref('');

const beforeUpload = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  uploading.value = true;
  message.value = '';

  try {
    const response = await api.post('/products/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    message.value = response.data.message;
    messageType.value = 'success';
    emit('upload-success');
    
    setTimeout(() => {
        message.value = '';
    }, 3000);

  } catch (error) {
    message.value = error.response?.data?.message || 'Upload failed';
    messageType.value = 'error';
  } finally {
    uploading.value = false;
  }
  
  // Return false to prevent auto upload by antd (since we handled it)
  return false;
};
</script>

<style scoped>
.excel-upload {
  display: flex;
  align-items: center;
  gap: 10px;
}
.message {
  font-size: 0.9em;
}
.success {
  color: green;
}
.error {
  color: red;
}
</style>
