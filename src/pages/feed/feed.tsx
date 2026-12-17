import { FEED_REFRESH_INTERVAL_MS } from '@/constants/app';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { selectFeeds, fetchFeeds } from '@services/feedsSlice';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, error, isLoading } = useSelector(selectFeeds);

  useEffect(() => {
    void dispatch(fetchFeeds());

    const interval = setInterval(() => {
      void dispatch(fetchFeeds());
    }, FEED_REFRESH_INTERVAL_MS);

    return (): void => {
      clearInterval(interval);
    };
  }, [dispatch]);

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };

  return (
    <FeedUI
      orders={orders}
      handleGetFeeds={handleGetFeeds}
      isLoading={isLoading}
      error={error?.message}
    />
  );
};
