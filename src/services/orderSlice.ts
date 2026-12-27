import { AUTH_SESSION_EXPIRED } from '@/constants/app';
import { orderBurgerApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { clearConstructor } from './burgerConstructorSlice';
import { fetchFeeds } from './feedsSlice';

import type { RootState } from './store';
import type { SerializedError } from '@reduxjs/toolkit';
import type { TOrder } from '@utils-types';

export const fetchOrderBurger = createAsyncThunk(
  'order/fetchOrderBurger',
  async (_, { getState, dispatch }) => {
    const { burgerConstructor } = getState() as RootState;

    const ingredientIds = [
      burgerConstructor.bun!._id,
      ...burgerConstructor.ingredients.map((item) => item._id),
      burgerConstructor.bun!._id,
    ];

    const result = await orderBurgerApi(ingredientIds);

    if ((getState() as RootState).user.user === null) {
      throw new Error(AUTH_SESSION_EXPIRED);
    }

    dispatch(clearConstructor());
    void dispatch(fetchFeeds());
    return result;
  }
);

type TOrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  error: SerializedError | null;
};

export const initialState: TOrderState = {
  orderRequest: false,
  orderModalData: null,
  error: null,
};

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrderModal: (state) => {
      state.orderModalData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderBurger.pending, (state) => {
        state.orderRequest = true;
        state.error = null;
      })
      .addCase(fetchOrderBurger.fulfilled, (state, action) => {
        state.orderRequest = false;
        state.orderModalData = action.payload.order;
      })
      .addCase(fetchOrderBurger.rejected, (state, action) => {
        state.orderRequest = false;
        state.error = action.error;
      });
  },
});

export const { clearOrderModal } = orderSlice.actions;

export const selectOrderRequest = (state: RootState): boolean =>
  state.order.orderRequest;

export const selectOrderModalData = (state: RootState): TOrder | null =>
  state.order.orderModalData;

export default orderSlice.reducer;
