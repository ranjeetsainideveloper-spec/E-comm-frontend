import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const queryToParams = (query = {}) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, value);
  });
  return params.toString();
};

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (query, thunkAPI) => {
  try {
    const qs = queryToParams(query);
    const { data } = await api.get(`/products${qs ? `?${qs}` : ''}`);
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Products fetch failed');
  }
});

export const fetchFeatured = createAsyncThunk('products/fetchFeatured', async (_, thunkAPI) => {
  try {
    const { data } = await api.get('/products/featured/list');
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }

    const { data: productData } = await api.get('/products?limit=12');
    return productData.docs || [];
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Featured fetch failed');
  }
});

export const fetchProductDetails = createAsyncThunk('products/details', async (id, thunkAPI) => {
  try {
    const { data } = await api.get(`/products/${id}`);
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Product fetch failed');
  }
});

export const fetchFilterMeta = createAsyncThunk('products/meta', async (_, thunkAPI) => {
  try {
    const { data } = await api.get('/products/filters/meta');
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Filter fetch failed');
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    featured: [],
    selected: null,
    page: 1,
    pages: 1,
    totalDocs: 0,
    meta: { brands: [], categories: [], sizes: [] },
    loading: false,
    error: ''
  },
  reducers: {
    clearSelectedProduct(state) {
      state.selected = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        const docs = action.payload.docs || [];
        state.items = docs;
        state.page = action.payload.page || 1;
        state.pages = action.payload.totalPages || 1;
        state.totalDocs = action.payload.totalDocs || state.items.length;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.items = [];
        state.totalDocs = 0;
        state.page = 1;
        state.pages = 1;
      })
      .addCase(fetchFeatured.fulfilled, (state, action) => {
        state.featured = action.payload || [];
      })
      .addCase(fetchFeatured.rejected, (state, action) => {
        state.error = action.payload || 'Featured fetch failed';
        state.featured = [];
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.selected = action.payload;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.error = action.payload || 'Product fetch failed';
        state.selected = null;
      })
      .addCase(fetchFilterMeta.fulfilled, (state, action) => {
        state.meta = action.payload || state.meta;
      })
      .addCase(fetchFilterMeta.rejected, (state) => {
        state.meta = {
          brands: [],
          categories: [],
          sizes: []
        };
      });
  }
});

export const { clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
