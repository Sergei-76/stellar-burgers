import { ProfileOrdersUI } from '@/components/ui/pages';
import { ORDERS_REFRESH_INTERVAL_MS } from '@/constants/app';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';
import { selectOrders, selectOrdersRequest, fetchUserOrders } from '@services/userSlice';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);
  const ordersRequest = useSelector(selectOrdersRequest);

  useEffect(() => {
    let active = true;
    let timerId: number | undefined;

    const refreshOrders = async (): Promise<void> => {
      await dispatch(fetchUserOrders());
      if (active) {
        timerId = window.setTimeout(() => {
          void refreshOrders();
        }, ORDERS_REFRESH_INTERVAL_MS);
      }
    };

    void refreshOrders();

    return (): void => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} isLoading={ordersRequest} />;
};
