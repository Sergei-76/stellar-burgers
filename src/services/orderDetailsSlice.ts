import { getOrderByNumberApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from './store';
import type { TOrder } from '@utils-types';

export const fetchOrderByNumber = createAsyncThunk(
  'orderDetails/fetchOrderByNumber',
  async (number: number) => getOrderByNumberApi(number)
);

type TOrderDetailsState = {
  orderData: TOrder | null;
  isLoading: boolean;
};

export const initialState: TOrderDetailsState = {
  orderData: null,
  isLoading: false,
};

export const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState,
  reducers: {
    clearOrderDetails: (state) => {
      state.orderData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderByNumber.pending, (state) => {
        state.orderData = null;
        state.isLoading = true;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        state.orderData = action.payload.orders[0] ?? null;
        state.isLoading = false;
      })
      .addCase(fetchOrderByNumber.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export const { clearOrderDetails } = orderDetailsSlice.actions;

export const selectOrderDetails = (state: RootState): TOrder | null =>
  state.orderDetails.orderData;

export default orderDetailsSlice.reducer;
