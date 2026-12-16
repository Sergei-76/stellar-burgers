import { ProfileOrdersUI } from '@/components/ui/pages';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';
import { selectOrders, selectOrdersRequest, fetchUserOrders } from '@services/userSlice';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);
  const ordersRequest = useSelector(selectOrdersRequest);

  useEffect(() => {
    void dispatch(fetchUserOrders());
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} isLoading={ordersRequest} />;
};
