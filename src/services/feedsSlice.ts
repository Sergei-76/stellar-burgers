import { getFeedsApi } from '@api';
import { createAction, createSlice, createAsyncThunk } from '@reduxjs/toolkit';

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
  connected: false,
  lastWsMessageAt: null,
  fetchStartedAt: null,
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
      state.lastWsMessageAt = Date.now();
    },
    wsError: (state, action: PayloadAction<string>) => {
      state.error = { message: action.payload };
      state.connected = false;
    },
    wsOpen: (state) => {
      state.connected = true;
      state.error = null;
    },
    wsClose: (state) => {
      state.connected = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.fetchStartedAt = Date.now();
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.isLoading = false;
        const wsIsNewer =
          state.lastWsMessageAt !== null &&
          (state.fetchStartedAt === null ||
            state.lastWsMessageAt > state.fetchStartedAt);

        if (!wsIsNewer) {
          state.orders = action.payload.orders;
          state.total = action.payload.total;
          state.totalToday = action.payload.totalToday;
        }
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error;
      });
  },
});

export const { wsMessage, wsError, wsOpen, wsClose } = feedsSlice.actions;
export const wsFeedConnect = createAction('feeds/wsConnect');
export const wsFeedDisconnect = createAction('feeds/wsDisconnect');

export const selectFeeds = (state: RootState): TFeedState => state.feeds;

export default feedsSlice.reducer;
