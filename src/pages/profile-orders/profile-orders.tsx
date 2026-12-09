import { ProfileOrdersUI } from '@/components/ui/pages';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';
import {
  selectOrders,
  fetchUserOrders,
  wsUserOrdersMessage,
  wsUserOrdersError,
} from '@services/userSlice';
import { getCookie } from '@utils/cookie';

import type { TOrdersData } from '@utils-types';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);

  useEffect(() => {
    void dispatch(fetchUserOrders());

    const token = getCookie('accessToken');
    if (!token) return;

    const ws = new WebSocket(
      `wss://norma.nomorepartiesby.ru/orders?token=${encodeURIComponent(token)}`
    );

    ws.onmessage = (event: MessageEvent<string>): void => {
      const data = JSON.parse(event.data) as TOrdersData;
      dispatch(wsUserOrdersMessage(data));
    };

    ws.onerror = (): void => {
      dispatch(wsUserOrdersError('Ошибка соединения с историей заказов'));
    };

    return (): void => {
      ws.close();
    };
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} />;
};
