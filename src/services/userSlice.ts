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
import type { SerializedError, PayloadAction } from '@reduxjs/toolkit';
import type { TUser, TOrder } from '@utils-types';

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
};

export const initialState: TUserState = {
  isAuthChecked: false,
  user: null,
  error: null,
  orders: [],
  ordersRequest: false,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    wsUserOrdersMessage: (state, action: PayloadAction<{ orders: TOrder[] }>) => {
      state.orders = action.payload.orders;
      state.error = null;
    },
    wsUserOrdersError: (state, action: PayloadAction<string>) => {
      state.error = { message: action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkUserAuth.fulfilled, (state, action) => {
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
        state.user = action.payload;
      })
      .addCase(updateUser.pending, (state) => {
        state.error = null;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.orders = [];
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.error = action.error;
      })
      .addCase(fetchUserOrders.pending, (state) => {
        state.ordersRequest = true;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.ordersRequest = false;
        state.orders = action.payload;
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

export const { wsUserOrdersMessage, wsUserOrdersError } = userSlice.actions;

export default userSlice.reducer;
