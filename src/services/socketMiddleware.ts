import { refreshToken } from '@utils/burger-api';
import { getCookie } from '@utils/cookie';

import type { Middleware } from '@reduxjs/toolkit';
import type { TOrdersData } from '@utils-types';

type TSocketActions = {
  wsConnect: string;
  wsDisconnect: string;
  onOpen: string;
  onError: string;
  onClose: string;
  onMessage: string;
};
console.log('middleware module loaded');
export const socketMiddleware =
  (wsUrl: string, actions: TSocketActions, withToken = false): Middleware =>
  ({ dispatch }) => {
    let socket: WebSocket | null = null;

    return (next) => (action) => {
      const { type } = action as { type: string };
      console.log('[ws-middleware] action:', type);

      if (type === actions.wsConnect) {
        if (!socket && (!withToken || getCookie('accessToken'))) {
          let url = wsUrl;

          if (withToken) {
            const token = getCookie('accessToken')?.replace('Bearer ', '');
            url = `${wsUrl}?token=${token}`;
          }
          console.log('[ws-middleware] opening socket:', url);
          socket = new WebSocket(url);

          socket.onopen = (): void => {
            dispatch({ type: actions.onOpen });
          };

          socket.onmessage = (event): void => {
            const data = JSON.parse(event.data as string) as TOrdersData & {
              message?: string;
            };

            if (withToken && data.message === 'Invalid or missing token') {
              refreshToken()
                .then(() => {
                  socket?.close();
                  socket = null;
                  dispatch({ type: actions.wsConnect });
                })
                .catch(() => {
                  socket = null;
                  dispatch({
                    type: actions.onError,
                    payload: 'Не удалось обновить токен',
                  });
                });
              return;
            }

            dispatch({ type: actions.onMessage, payload: data });
          };

          socket.onclose = (): void => {
            socket = null;
            dispatch({ type: actions.onClose });
          };

          socket.onerror = (): void => {
            dispatch({
              type: actions.onError,
              payload: 'Ошибка соединения с сервером',
            });
          };
        }
      } else if (type === actions.wsDisconnect && socket) {
        socket.close();
        socket = null;
      }

      next(action);
    };
  };
