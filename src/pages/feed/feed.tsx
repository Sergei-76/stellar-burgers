import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { selectFeeds, fetchFeeds, wsMessage, wsError } from '@services/feedsSlice';
import { useDispatch, useSelector } from '@services/store';

import type { TOrdersData } from '@utils-types';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders } = useSelector(selectFeeds);

  useEffect(() => {
    void dispatch(fetchFeeds());

    const ws = new WebSocket('wss://norma.nomorepartiesby.ru/orders/all');

    ws.onmessage = (event: MessageEvent<string>): void => {
      const data = JSON.parse(event.data) as TOrdersData;
      dispatch(wsMessage(data));
    };

    ws.onerror = (): void => {
      dispatch(wsError('Ошибка соединения с лентой заказов'));
    };

    ws.onclose = (): void => {
      dispatch(wsError('Соединение с лентой заказов закрыто'));
    };

    return (): void => {
      ws.close();
    };
  }, [dispatch]);

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };

  if (!orders.length) {
    return <Preloader />;
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
