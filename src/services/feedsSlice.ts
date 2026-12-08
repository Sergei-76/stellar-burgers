import { getFeedsApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from './store';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { TFeedState, TOrdersData } from '@utils-types';

export const fetchFeeds = createAsyncThunk('feeds/fetchAll', async () => getFeedsApi());

export const initialState: TFeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null,
};

export const feedsSlice = createSlice({
  name: 'feeds',
  initialState,
  reducers: {
    wsMessage: (state, action: PayloadAction<TOrdersData>) => {
      state.orders = action.payload.orders;
      state.total = action.payload.total;
      state.totalToday = action.payload.totalToday;
      state.error = null;
    },
    wsError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    wsClose: (state) => {
      state.orders = [];
      state.total = 0;
      state.totalToday = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
        state.isLoading = false;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error;
      });
  },
});

export const { wsMessage, wsError, wsClose } = feedsSlice.actions;

export const selectFeeds = (state: RootState): TFeedState => state.feeds;

export default feedsSlice.reducer;
