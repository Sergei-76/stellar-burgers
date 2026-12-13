import {
  getUserApi,
  loginUserApi,
  registerUserApi,
  logoutApi,
  updateUserApi,
  getOrdersApi,
} from '@api';
import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';

import { setCookie, deleteCookie } from '@utils/cookie';

import type { RootState } from './store';
import type { TLoginData, TRegisterData } from '@api';
import type { SerializedError, PayloadAction } from '@reduxjs/toolkit';
import type { TUser, TOrder, TOrdersData } from '@utils-types';

export const checkUserAuth = createAsyncThunk('user/checkUserAuth', async () =>
  getUserApi()
);

export const fetchUserOrders = createAsyncThunk('user/fetchOrders', async () =>
  getOrdersApi()
);

export const loginUser = createAsyncThunk('user/login', async (data: TLoginData) => {
  const res = await loginUserApi(data);
  setCookie('accessToken', res.accessToken);
  localStorage.setItem('refreshToken', res.refreshToken);
  return res.user;
});

export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData) => {
    const res = await registerUserApi(data);
    setCookie('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    return res.user;
  }
);

export const updateUser = createAsyncThunk(
  'user/update',
  async (data: Partial<TRegisterData>) => {
    const res = await updateUserApi(data);
    return res.user;
  }
);

export const logoutUser = createAsyncThunk('user/logout', async () => {
  await logoutApi();
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
});

type TUserState = {
  isAuthChecked: boolean;
  user: TUser | null;
  error: SerializedError | null;
  orders: TOrder[];
  ordersRequest: boolean;
  wsConnected: boolean;
  lastWsMessageAt: number | null;
  fetchStartedAt: number | null;
  sessionId: number;
  ordersSessionId: number | null;
  profileSessionId: number | null;
};

export const initialState: TUserState = {
  isAuthChecked: false,
  user: null,
  error: null,
  orders: [],
  ordersRequest: false,
  wsConnected: false,
  lastWsMessageAt: null,
  fetchStartedAt: null,
  sessionId: 0,
  ordersSessionId: null,
  profileSessionId: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    wsUserMessage: (state, action: PayloadAction<TOrdersData>) => {
      if (!state.user) return;
      state.orders = action.payload.orders;
      state.lastWsMessageAt = Date.now();
    },
    wsUserError: (state, action: PayloadAction<string>) => {
      state.error = { message: action.payload };
      state.wsConnected = false;
    },
    wsUserOpen: (state) => {
      state.wsConnected = true;
      state.error = null;
    },
    wsUserClose: (state) => {
      state.wsConnected = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        state.sessionId += 1;
        state.isAuthChecked = true;
        state.user = action.payload.user;
      })
      .addCase(checkUserAuth.rejected, (state) => {
        state.isAuthChecked = true;
        state.user = null;
      })
      .addCase(checkUserAuth.pending, (state) => {
        state.isAuthChecked = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.sessionId += 1;
        state.isAuthChecked = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(loginUser.pending, (state) => {
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.sessionId += 1;
        state.isAuthChecked = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(registerUser.pending, (state) => {
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (state.profileSessionId !== state.sessionId) return;
        state.user = action.payload;
      })
      .addCase(updateUser.pending, (state) => {
        state.profileSessionId = state.sessionId;
        state.error = null;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.sessionId += 1;
        state.user = null;
        state.orders = [];
        state.ordersSessionId = null;
        state.profileSessionId = null;
        state.lastWsMessageAt = null;
        state.fetchStartedAt = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(fetchUserOrders.pending, (state) => {
        state.ordersRequest = true;
        state.ordersSessionId = state.sessionId;
        state.fetchStartedAt = Date.now();
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.ordersRequest = false;
        if (state.ordersSessionId !== state.sessionId) return;
        const wsIsNewer =
          state.lastWsMessageAt !== null &&
          (state.fetchStartedAt === null ||
            state.lastWsMessageAt > state.fetchStartedAt);

        if (!wsIsNewer) {
          state.orders = action.payload;
        }
      })
      .addCase(fetchUserOrders.rejected, (state) => {
        state.ordersRequest = false;
      });
  },
});

export const selectIsAuthChecked = (state: RootState): boolean =>
  state.user.isAuthChecked;

export const selectUser = (state: RootState): TUser | null => state.user.user;

export const selectOrders = (state: RootState): TOrder[] => state.user.orders;

export const { wsUserMessage, wsUserError, wsUserOpen, wsUserClose } = userSlice.actions;
export const wsUserConnect = createAction('user/wsConnect');
export const wsUserDisconnect = createAction('user/wsDisconnect');

export default userSlice.reducer;
