import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import {
  selectFeeds,
  fetchFeeds,
  wsFeedConnect,
  wsFeedDisconnect,
} from '@services/feedsSlice';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, error } = useSelector(selectFeeds);

  useEffect(() => {
    void dispatch(wsFeedConnect());

    return (): void => {
      dispatch(wsFeedDisconnect());
    };
  }, [dispatch]);

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };
  if (error) {
    return (
      <p className="text text_type_main-default text_color_error">
        Не удалось загрузить данные. Проверьте соединение и попробуйте позже.
      </p>
    );
  }
  if (!orders.length) {
    // prettier-ignore
    return(<Preloader />);
  }
  // prettier-ignore
  return (<FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />);
};
