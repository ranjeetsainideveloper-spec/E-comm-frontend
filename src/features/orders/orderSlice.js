import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const createOrder = createAsyncThunk('orders/create', async (payload, thunkAPI) => {
  try {
    const { data } = await api.post('/orders', payload);
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Order create failed');
  }
});

export const fetchMyOrders = createAsyncThunk('orders/my', async (_, thunkAPI) => {
  try {
    const { data } = await api.get('/orders/myorders');
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Orders fetch failed');
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    latest: null,
    loading: false,
    error: ''
  },
  reducers: {
    clearLatestOrder(state) {
      state.latest = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.latest = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.items = action.payload || [];
      });
  }
});

export const { clearLatestOrder } = orderSlice.actions;
export default orderSlice.reducer;
