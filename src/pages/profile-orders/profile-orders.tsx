import { ProfileOrdersUI } from '@/components/ui/pages';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';
import {
  selectOrders,
  wsUserConnect,
  wsUserDisconnect,
  fetchUserOrders,
} from '@services/userSlice';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);

  useEffect(() => {
    let cancelled = false;
    void dispatch(fetchUserOrders())
      .unwrap()
      .catch(() => null)
      .then(() => {
        if (!cancelled) {
          dispatch(wsUserConnect());
        }
      });

    return (): void => {
      cancelled = true;
      dispatch(wsUserDisconnect());
    };
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} />;
};
