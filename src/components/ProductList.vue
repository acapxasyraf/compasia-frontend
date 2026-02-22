<template>
  <div class="product-list">
    <div class="header-section">
      <h2>Product Master List</h2>
      <ExcelUpload @upload-success="handleUploadSuccess" />
    </div>

    <a-card class="filter-card" :bordered="false">
      <div class="filters-grid">
        <div class="filter-item">
          <label>Search</label>
          <a-input-search v-model:value="search" placeholder="Search Product ID..." @search="debouncedSearch"
            @change="debouncedSearch" allow-clear />
        </div>

        <div class="filter-item">
          <label>Brand</label>
          <a-select v-model:value="filterBrand" placeholder="All Brands" @change="handleBrandChange" allow-clear
            style="width: 100%">
            <a-select-option v-for="brand in filterOptions.brands" :key="brand" :value="brand">{{ brand
              }}</a-select-option>
          </a-select>
        </div>

        <div class="filter-item">
          <label>Type</label>
          <a-select v-model:value="filterType" placeholder="All Types" @change="handleTypeChange" allow-clear
            style="width: 100%">
            <a-select-option v-for="type in filterOptions.types" :key="type" :value="type">{{ type }}</a-select-option>
          </a-select>
        </div>

        <div class="filter-item">
          <label>Model</label>
          <a-select v-model:value="filterModel" placeholder="All Models" @change="handleModelChange" allow-clear
            style="width: 100%">
            <a-select-option v-for="model in filterOptions.models" :key="model" :value="model">{{ model
              }}</a-select-option>
          </a-select>
        </div>

        <div class="filter-item">
          <label>Capacity</label>
          <a-select v-model:value="filterCapacity" placeholder="All Capacities" @change="debouncedSearch" allow-clear
            style="width: 100%">
            <a-select-option v-for="capacity in filterOptions.capacities" :key="capacity" :value="capacity">{{ capacity
              }}</a-select-option>
          </a-select>
        </div>
      </div>
    </a-card>

    <a-card :bordered="false" class="table-card">
      <a-table :columns="columns" :data-source="products" :pagination="pagination" :loading="loading"
        @change="handleTableChange" row-key="id" size="middle">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'product_id'">
            <a-tag color="blue">{{ record.product_id }}</a-tag>
          </template>
          <template v-if="column.key === 'quantity'">
            <a-tag :color="record.quantity > 0 ? 'green' : 'red'">
              {{ record.quantity }}
            </a-tag>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import ExcelUpload from './ExcelUpload.vue';
import api from '../lib/api';

const products = ref([]);
const search = ref('');
const filterBrand = ref(undefined);
const filterType = ref(undefined);
const filterModel = ref(undefined);
const filterCapacity = ref(undefined);
const loading = ref(false);
const filterOptions = ref({
  types: [],
  brands: [],
  models: [],
  capacities: []
});

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
});

const sorter = ref({
  field: 'product_id',
  order: 'ascend',
});

const columns = [
  { title: 'Product ID', dataIndex: 'product_id', key: 'product_id', sorter: true },
  { title: 'Type', dataIndex: 'type', key: 'type', sorter: true },
  { title: 'Brand', dataIndex: 'brand', key: 'brand', sorter: true },
  { title: 'Model', dataIndex: 'model', key: 'model', sorter: true },
  { title: 'Capacity', dataIndex: 'capacity', key: 'capacity', sorter: true },
  { title: 'Quantity', dataIndex: 'quantity', key: 'quantity', sorter: true, align: 'center' },
];

const fetchFilters = async () => {
  try {
    const response = await api.get('/products/filters', {
      params: {
        brand: filterBrand.value,
        type: filterType.value,
        model: filterModel.value
      }
    });
    filterOptions.value = response.data;
  } catch (error) {
    console.error('Error fetching filters:', error);
  }
};

const handleBrandChange = () => {
  filterModel.value = undefined;
  filterCapacity.value = undefined;
  fetchFilters();
  fetchProducts(1);
};

const handleTypeChange = () => {
  fetchFilters();
  fetchProducts(1);
};

const handleModelChange = () => {
  filterCapacity.value = undefined;
  fetchFilters();
  fetchProducts(1);
};

const fetchProducts = async (page = 1, pageSize = 10) => {
  loading.value = true;
  try {
    const response = await api.get('/products', {
      params: {
        page,
        per_page: pageSize,
        search: search.value,
        brand: filterBrand.value,
        type: filterType.value,
        model: filterModel.value,
        capacity: filterCapacity.value,
        sort_by: sorter.value.field,
        sort_order: sorter.value.order === 'ascend' ? 'asc' : 'desc'
      }
    });
    products.value = response.data.data;
    pagination.value = {
      ...pagination.value,
      current: response.data.current_page,
      pageSize: response.data.per_page,
      total: response.data.total,
    };
  } catch (error) {
    console.error('Error fetching products:', error);
  } finally {
    loading.value = false;
  }
};

const handleTableChange = (pag, filters, sort) => {
  if (sort.field) {
    sorter.value = sort;
  }
  // pag.pageSize comes from the size changer
  fetchProducts(pag.current, pag.pageSize);
};

const handleUploadSuccess = () => {
  fetchProducts(pagination.value.current);
};

let timeout;
const debouncedSearch = () => {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    fetchProducts(1);
  }, 300);
};

const handleProductUpdate = () => {
  fetchProducts(pagination.value.current);
};

onMounted(() => {
  fetchFilters();
  fetchProducts();
  window.addEventListener('product-update', handleProductUpdate);
});

onUnmounted(() => {
  window.removeEventListener('product-update', handleProductUpdate);
});
</script>

<style scoped>
.product-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-section h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
}

.filter-card {
  border-radius: 8px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-items: end;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-item label {
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
}

.table-card {
  border-radius: 8px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
</style>
