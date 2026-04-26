import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, thunkAPI) => {
  try {
    const { data } = await api.get('/cart');
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Cart fetch failed');
  }
});

export const addToCart = createAsyncThunk('cart/add', async (payload, thunkAPI) => {
  try {
    const { data } = await api.post('/cart/add', payload);
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Add to cart failed');
  }
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity, size }, thunkAPI) => {
  try {
    const { data } = await api.put(`/cart/item/${itemId}`, { quantity, size });
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Update cart failed');
  }
});

export const removeCartItem = createAsyncThunk('cart/remove', async (itemId, thunkAPI) => {
  try {
    const { data } = await api.delete(`/cart/item/${itemId}`);
    return data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Remove item failed');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], subtotal: 0, loading: false, error: '' },
  reducers: {},
  extraReducers: (builder) => {
    const applyCart = (state, action) => {
      state.items = action.payload.items || [];
      state.subtotal = action.payload.subtotal || 0;
      state.loading = false;
    };

    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchCart.fulfilled, applyCart)
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToCart.pending, (state) => {
        state.error = '';
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(addToCart.fulfilled, applyCart)
      .addCase(updateCartItem.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateCartItem.fulfilled, applyCart)
      .addCase(removeCartItem.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(removeCartItem.fulfilled, applyCart);
  }
});

export default cartSlice.reducer;
