import { getFeedsApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from './store';
import type { TFeedState } from '@utils-types';

export const fetchFeeds = createAsyncThunk('feeds/fetchAll', async () => getFeedsApi());

type TFeedsSlice = TFeedState & {
  activeRequestId: string | null;
};

export const initialState: TFeedsSlice = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null,
  activeRequestId: null,
};

export const feedsSlice = createSlice({
  name: 'feeds',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state, action) => {
        state.isLoading = state.orders.length === 0;
        state.error = null;
        state.activeRequestId = action.meta.requestId;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.isLoading = false;

        const next = action.payload.orders;
        const unchanged =
          state.orders.length === next.length &&
          state.orders.every(
            (order, i) =>
              order.number === next[i].number && order.status === next[i].status
          );
        if (!unchanged) {
          state.orders = next;
        }

        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.error = {
          message: action.error.message ?? 'Не удалось загрузить ленту заказов',
        };
      });
  },
});

export const selectFeeds = (state: RootState): TFeedState => state.feeds;

export default feedsSlice.reducer;
