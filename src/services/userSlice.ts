import { AUTH_SESSION_EXPIRED } from '@/constants/app';
import {
  getUserApi,
  loginUserApi,
  registerUserApi,
  logoutApi,
  updateUserApi,
  getOrdersApi,
} from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { setCookie, deleteCookie } from '@utils/cookie';

import type { RootState } from './store';
import type { TLoginData, TRegisterData } from '@api';
import type { SerializedError } from '@reduxjs/toolkit';
import type { TUser, TOrder } from '@utils-types';

const isAuthRequestStale = (authRequestId: string | null, requestId: string): boolean =>
  authRequestId !== requestId;

export const checkUserAuth = createAsyncThunk(
  'user/checkUserAuth',
  async (_, { getState, requestId }) => {
    const { authRequestId } = (getState() as RootState).user;
    if (isAuthRequestStale(authRequestId, requestId)) {
      throw new Error(AUTH_SESSION_EXPIRED);
    }
    return getUserApi();
  }
);

export const fetchUserOrders = createAsyncThunk('user/fetchOrders', async () =>
  getOrdersApi()
);

export const loginUser = createAsyncThunk(
  'user/login',
  async (data: TLoginData, { getState, requestId }) => {
    const state = getState() as RootState;
    if (isAuthRequestStale(state.user.authRequestId, requestId)) {
      throw new Error(AUTH_SESSION_EXPIRED);
    }

    const res = await loginUserApi(data);

    if (isAuthRequestStale((getState() as RootState).user.authRequestId, requestId)) {
      throw new Error(AUTH_SESSION_EXPIRED);
    }

    setCookie('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    return res.user;
  }
);

export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData, { getState, requestId }) => {
    const state = getState() as RootState;
    if (isAuthRequestStale(state.user.authRequestId, requestId)) {
      throw new Error(AUTH_SESSION_EXPIRED);
    }

    const res = await registerUserApi(data);

    if (isAuthRequestStale((getState() as RootState).user.authRequestId, requestId)) {
      throw new Error(AUTH_SESSION_EXPIRED);
    }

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
  authRequestId: string | null;
  profileRequestId: string | null;
  ordersRequestId: string | null;
};

export const initialState: TUserState = {
  isAuthChecked: false,
  user: null,
  error: null,
  orders: [],
  ordersRequest: false,
  authRequestId: null,
  profileRequestId: null,
  ordersRequestId: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkUserAuth.pending, (state, action) => {
        state.isAuthChecked = false;
        state.authRequestId = action.meta.requestId;
      })
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.isAuthChecked = true;
        state.user = action.payload.user;
      })
      .addCase(checkUserAuth.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.isAuthChecked = true;
        state.user = null;
      })
      .addCase(loginUser.pending, (state, action) => {
        state.error = null;
        state.authRequestId = action.meta.requestId;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.isAuthChecked = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.error = action.error;
      })
      .addCase(registerUser.pending, (state, action) => {
        state.error = null;
        state.authRequestId = action.meta.requestId;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.isAuthChecked = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.error = action.error;
      })
      .addCase(updateUser.pending, (state, action) => {
        state.profileRequestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (state.profileRequestId !== action.meta.requestId) return;
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        if (state.profileRequestId !== action.meta.requestId) return;
        state.error = action.error;
      })
      .addCase(logoutUser.pending, (state) => {
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isAuthChecked = true;
        state.user = null;
        state.orders = [];
        state.ordersRequest = false;
        state.authRequestId = null;
        state.profileRequestId = null;
        state.ordersRequestId = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(fetchUserOrders.pending, (state, action) => {
        state.ordersRequest = true;
        state.ordersRequestId = action.meta.requestId;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        if (state.ordersRequestId !== action.meta.requestId) return;
        state.ordersRequest = false;
        state.orders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        if (state.ordersRequestId !== action.meta.requestId) return;
        state.ordersRequest = false;
      });
  },
});

export const selectIsAuthChecked = (state: RootState): boolean =>
  state.user.isAuthChecked;
export const selectUser = (state: RootState): TUser | null => state.user.user;
export const selectOrders = (state: RootState): TOrder[] => state.user.orders;
export const selectOrdersRequest = (state: RootState): boolean =>
  state.user.ordersRequest;
export default userSlice.reducer;
