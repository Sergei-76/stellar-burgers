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
};

export const initialState: TOrderDetailsState = {
  orderData: null,
  requestedNumber: null,
  isLoading: false,
  fetchError: false,
};

export const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState,
  reducers: {
    clearOrderDetails: (state) => {
      state.orderData = null;
      state.requestedNumber = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderByNumber.pending, (state, action) => {
        state.orderData = null;
        state.requestedNumber = action.meta.arg;
        state.isLoading = true;
        state.fetchError = false;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        if (action.meta.arg === state.requestedNumber) {
          state.orderData = action.payload.orders[0] ?? null;
          state.isLoading = false;
        }
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        if (action.meta.arg === state.requestedNumber) {
          state.isLoading = false;
          state.fetchError = true;
        }
      });
  },
});

export const { clearOrderDetails } = orderDetailsSlice.actions;

export const selectOrderDetails = (state: RootState): TOrder | null =>
  state.orderDetails.orderData;

export const selectOrderDetailsError = (state: RootState): boolean =>
  state.orderDetails.fetchError;

export default orderDetailsSlice.reducer;
