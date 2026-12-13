import { configureStore } from '@reduxjs/toolkit';
import { useDispatch as dispatchHook, useSelector as selectorHook } from 'react-redux';

import {
  wsFeedConnect,
  wsFeedDisconnect,
  wsMessage,
  wsError,
  wsOpen,
  wsClose,
} from '@services/feedsSlice';
import {
  wsUserConnect,
  wsUserDisconnect,
  wsUserMessage,
  wsUserError,
  wsUserOpen,
  wsUserClose,
} from '@services/userSlice';
import { WS_FEED_URL, WS_USER_URL } from '@utils/burger-api';

import { rootReducer } from './rootReducer';
import { socketMiddleware } from './socketMiddleware';

const feedSocketActions = {
  wsConnect: wsFeedConnect.type,
  wsDisconnect: wsFeedDisconnect.type,
  onOpen: wsOpen.type,
  onError: wsError.type,
  onClose: wsClose.type,
  onMessage: wsMessage.type,
};

const userSocketActions = {
  wsConnect: wsUserConnect.type,
  wsDisconnect: wsUserDisconnect.type,
  onOpen: wsUserOpen.type,
  onError: wsUserError.type,
  onClose: wsUserClose.type,
  onMessage: wsUserMessage.type,
};

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      socketMiddleware(WS_FEED_URL, feedSocketActions),
      socketMiddleware(WS_USER_URL, userSocketActions, true)
    ),
});

export type RootState = ReturnType<typeof rootReducer>;

export type AppDispatch = typeof store.dispatch;

export const useDispatch = dispatchHook.withTypes<AppDispatch>();
export const useSelector = selectorHook.withTypes<RootState>();

export default store;
