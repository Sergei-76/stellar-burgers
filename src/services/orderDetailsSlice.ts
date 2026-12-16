import { getOrderByNumberApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from './store';
import type { TOrder } from '@utils-types';

export const fetchOrderByNumber = createAsyncThunk(
  'orderDetails/fetchOrderByNumber',
  async (number: number) => {
    const data = await getOrderByNumberApi(number);

    if (!data?.success || !data.orders?.length) {
      throw new Error('Заказ не найден');
    }

    return data;
  }
);

type TOrderDetailsState = {
  orderData: TOrder | null;
  requestedNumber: number | null;
  isLoading: boolean;
  fetchError: boolean;
  activeRequestId: string | null;
};

export const initialState: TOrderDetailsState = {
  orderData: null,
  requestedNumber: null,
  isLoading: false,
  fetchError: false,
  activeRequestId: null,
};

export const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState,
  reducers: {
    clearOrderDetails: (state) => {
      state.orderData = null;
      state.requestedNumber = null;
      state.activeRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderByNumber.pending, (state, action) => {
        state.orderData = null;
        state.requestedNumber = action.meta.arg;
        state.isLoading = true;
        state.fetchError = false;
        state.activeRequestId = action.meta.requestId;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.orderData = action.payload.orders[0] ?? null;
        state.isLoading = false;
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.fetchError = true;
      });
  },
});

export const { clearOrderDetails } = orderDetailsSlice.actions;
export const selectOrderDetails = (state: RootState): TOrder | null =>
  state.orderDetails.orderData;

export const selectOrderDetailsError = (state: RootState): boolean =>
  state.orderDetails.fetchError;

export default orderDetailsSlice.reducer;
