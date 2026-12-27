import { Preloader, OrderInfoUI } from '@ui';
import { clsx } from 'clsx';
import { useEffect, useMemo } from 'react';
import { useParams, useLocation, useMatch } from 'react-router-dom';

import { selectFeeds } from '@services/feedsSlice';
import { selectIngredients, selectIngredientsError } from '@services/ingredientsSlice';
import {
  selectOrderDetails,
  selectOrderDetailsError,
  fetchOrderByNumber,
} from '@services/orderDetailsSlice';
import { useSelector, useDispatch } from '@services/store';
import { selectOrders } from '@services/userSlice';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams<{ number: string }>();
  const dispatch = useDispatch();
  const currentNumber = Number(number);
  const ingredients: TIngredient[] = useSelector(selectIngredients);
  const ingredientsError = useSelector(selectIngredientsError);
  const feedOrders = useSelector(selectFeeds).orders;
  const userOrders = useSelector(selectOrders);
  const fetchedOrder = useSelector(selectOrderDetails);
  const fetchError = useSelector(selectOrderDetailsError);
  const location = useLocation();

  const isModal = Boolean(
    (location.state as { background?: Location } | null)?.background
  );

  const isProfileOrder = Boolean(useMatch('/profile/orders/:number'));
  const sourceOrders = isProfileOrder ? userOrders : feedOrders;
  const orderData =
    sourceOrders.find((order) => order.number === currentNumber) ??
    (fetchedOrder?.number === currentNumber ? fetchedOrder : null);

  useEffect(() => {
    if (!orderData && number) {
      void dispatch(fetchOrderByNumber(currentNumber));
    }
  }, [orderData, number, dispatch]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    if (fetchError) {
      return (
        <p className={clsx('text text_type_main-medium pt-10')}>
          Заказ не найден или не удалось загрузить данные
        </p>
      );
    }

    if (ingredientsError) {
      return (
        <p className={clsx('text text_type_main-medium pt-10')}>
          Не удалось загрузить состав заказа. Проверьте соединение и обновите страницу
        </p>
      );
    }

    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} showNumber={!isModal} />;
};
