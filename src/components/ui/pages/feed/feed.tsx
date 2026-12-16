import { OrdersList, FeedInfo } from '@components';
import { RefreshButton } from '@krgaa/react-developer-burger-ui-components';
import { Preloader } from '@ui';
import { memo } from 'react';

import type { FeedUIProps } from './type';

import styles from './feed.module.css';

export const FeedUI = memo(function FeedUI({
  orders,
  handleGetFeeds,
  isLoading,
  error,
}: FeedUIProps): React.JSX.Element {
  return (
    <main className={styles.containerMain}>
      <div className={`${styles.titleBox} mt-10 mb-5`}>
        <h1 className="text text_type_main-large">Лента заказов</h1>
        <RefreshButton text="Обновить" onClick={handleGetFeeds} extraClass={'ml-30'} />
      </div>
      <div className={styles.main}>
        <div className={styles.columnOrders}>
          {error ? (
            <p className="text text_type_main-default text_color_error pt-10">
              Не удалось загрузить данные. Проверьте соединение и попробуйте позже.
            </p>
          ) : isLoading || !orders.length ? (
            <Preloader />
          ) : (
            <OrdersList orders={orders} />
          )}
        </div>
        <div className={styles.columnInfo}>
          <FeedInfo />
        </div>
      </div>
    </main>
  );
});
